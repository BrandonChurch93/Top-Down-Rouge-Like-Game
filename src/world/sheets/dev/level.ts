// The test pack in the REAL level: the scene of the build (createLevelScene of src/scenes/level/index.ts) on
// the one render path of the build (src/core/renderer.ts), shown a run of the real rules (createSim of
// src/sim/index.ts with the modules of the registry) which this page rides by inputs alone. On
// `window.sheetsLevel` the still script starts the run, rides it to a second of the rules' clock, enters the
// test pack and takes the picture. Two painters are named for the pack: the ground (the test tile over the
// view) and every enemy (a coded shadow, the test body turning a frame every few ticks by `sink.now`, scaled
// by the body's radius of the rules). Nothing here is the scene's: the scene asks `lookFor`, the painters lay
// frames by `lay`, the scene's own sink draws `frame(name)`. Before `enter` and after `leave` the level shows
// its stand-ins. The page reads no clock. No part of the built site.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { settingNumber } from '../../../data/index';
import { CAP_ROW_NAMES, STEER_GRID, buildModules, createSim, firstRideStart, viewOf } from '../../../sim/index';
import type { CapRowName, InputBody, Sim, State } from '../../../sim/index';
import { createLevelScene } from '../../../scenes/level/index';
import type { LevelView } from '../../../scenes/level/view';
import { ANY, enter, entered, frameInfo, lay, leave, paint } from '../../index';

const PACK = 'test';
/** Ticks of the rules a frame of the turning body is held: the test part's own (its manifest says the same). */
const HOLD = 6;
const TURNS = 8;
/** The page's rider: seconds for one turn of his round. His way of riding, no number of the game. */
const ROUND_S = 9;
let asked = 0;

paint(PACK, 'ground', ANY, ANY, (it, s) => {
  asked++;
  const tile = frameInfo('test-floor/tile');
  if (!tile) return;
  const x0 = Math.floor((it.x - it.x2 / 2) / tile.wL), x1 = Math.ceil((it.x + it.x2 / 2) / tile.wL);
  const y0 = Math.floor((it.y - it.y2 / 2) / tile.hL), y1 = Math.ceil((it.y + it.y2 / 2) / tile.hL);
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) lay(s, 'test-floor/tile', (i + 0.5) * tile.wL, (j + 0.5) * tile.hL);
});

paint(PACK, 'enemy', ANY, ANY, (it, s) => {
  asked++;
  const turn = `test-body/turn_${(Math.floor((s.now ?? 0) / HOLD) + it.id) % TURNS}`;
  const f = frameInfo(turn);
  if (!f) return;
  s.add('disc', it.x, it.y + it.size / 2, it.size, it.size / 2, 0, 0x000000, 1 / 3);
  // the frame's rim lies on the rules' round: half its width is drawn as the body's radius
  lay(s, turn, it.x, it.y, it.size / (f.wL / 2), it.facing < 0);
});

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let run: Sim | null = null;

/** The inputs of one step: a slow round on the field; every overlay answered with its first choice. */
function inputs(state: State, hz: number): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay !== null) {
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
  const turn = (state.clock.tick / (ROUND_S * hz)) * 2 * Math.PI;
  // `+ 0` so that no minus zero goes into an input.
  return [{ type: 'steer', x: Math.round(Math.cos(turn) * STEER_GRID) + 0, y: Math.round(Math.sin(turn) * STEER_GRID) + 0 }];
}

function need(): Sim {
  if (!run) throw new Error('No run is started: call sheetsLevel.startRun first');
  return run;
}

const sheetsLevel = {
  width, height,
  enter: (base: string) => enter(PACK, base),
  leave: () => leave(PACK),
  entered: () => entered(PACK),
  /** How many times a painter of this page was asked since the last call. */
  asked(): number { const n = asked; asked = 0; return n; },
  /** Start a run of the real rules in this window's view. */
  startRun(row: string, seed: number): { w: number; h: number } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    run = createSim({ ...firstRideStart(), view: viewOf(width / height) }, seed, row as CapRowName, buildModules());
    scene.reset();
    return { w: run.state.view.w, h: run.state.view.h };
  },
  /** Ride the run to `seconds` of the rules' clock; the scene is ticked with every step's events, as the app ticks it. */
  rideTo(seconds: number): { end: string; clockS: number; enemies: number; tick: number } {
    const sim = need();
    const hz = settingNumber('sim_step_hz');
    let end = 'stepCap';
    // The most steps: twice the seconds asked, overlays included.
    for (let steps = 0; steps < 2 * seconds * hz; steps++) {
      if (sim.state.clock.tick >= seconds * hz) { end = 'reached'; break; }
      if (sim.state.run.end !== null) { end = 'runOver'; break; }
      const report = sim.step(inputs(sim.state, hz));
      scene.tick(sim.state, report.events);
    }
    return { end, clockS: sim.state.clock.tick / hz, enemies: sim.state.enemies.length, tick: sim.state.clock.tick };
  },
  /** One picture on the canvas; what the scene's view counted for it. */
  show(alpha: number): { parts: number; pool: number; dynamicShapes: number; pictures: number; standIns: number } {
    scene.setDiagnostic('none');
    scene.draw(need().state, alpha);
    stage.renderer.render(top);
    finish(stage);
    return { ...(scene as LevelView).counts(), standIns: scene.standIns().length };
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha: number): string {
    sheetsLevel.show(alpha);
    return canvas.toDataURL('image/png');
  },
};
declare global { interface Window { sheetsLevel: typeof sheetsLevel } }
window.sheetsLevel = sheetsLevel;
