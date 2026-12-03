// The dev page of a level's scene. It makes a fixture state (demo-state.ts), shows it through the scene on
// the one render path of the build, and gives dev/still.mjs a small interface on `window.sceneDev`.
// It reads no clock: the still script times the draws from outside the page.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import type { CapRowName } from '../../../sim/contract/index';
import { CAP_ROW_NAMES } from '../../../sim/contract/index';
import type { SceneDiagnostic } from '../../../contracts/level-scene';
import { createLevelScene } from '../index';
import type { LevelView } from '../view';
import { capScene, demoScene } from './demo-state';
import type { DevScene } from './demo-state';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let shown: DevScene | null = null;

function capRow(name: string): CapRowName {
  if (!(CAP_ROW_NAMES as readonly string[]).includes(name)) throw new Error(`There is no cap row "${name}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
  return name as CapRowName;
}

/** Make a state and show it to the scene: once at the tick its hazards began, once at its own tick with its events, then `after` ticks more, the late events on the last. */
function load(which: string, row: string, after: number): { enemies: number; hazards: number; tick: number } {
  const dev = which === 'cap' ? capScene(width / height, capRow(row)) : which === 'demo' ? demoScene(width / height, capRow(row)) : null;
  if (!dev) throw new Error(`There is no dev scene "${which}": the scenes are demo, cap`);
  scene.reset();
  const tick = dev.state.clock.tick;
  dev.state.clock.tick = dev.firstTick;
  scene.tick(dev.state, []);
  dev.state.clock.tick = tick;
  scene.tick(dev.state, dev.events);
  for (let i = 1; i <= after; i++) {
    dev.state.clock.tick++;
    const now = dev.state.clock.tick;
    scene.tick(dev.state, i === after ? dev.late.map((e) => ({ ...e, tick: now })) : []);
  }
  shown = dev;
  return { enemies: dev.state.enemies.length, hazards: dev.state.hazards.length, tick: dev.state.clock.tick };
}

function need(): DevScene {
  if (!shown) throw new Error('No dev scene is loaded: call sceneDev.load first');
  return shown;
}

const sceneDev = {
  width, height,
  load,
  /** One picture on the canvas. */
  show(alpha: number, diagnostic: SceneDiagnostic): { parts: number; pool: number; dynamicShapes: number } {
    scene.setDiagnostic(diagnostic);
    scene.draw(need().state, alpha);
    stage.renderer.render(top);
    finish(stage);
    return (scene as LevelView).counts();
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha: number, diagnostic: SceneDiagnostic): string {
    sceneDev.show(alpha, diagnostic);
    return canvas.toDataURL('image/png');
  },
  /** `n` calls of draw() alone, alpha stepping through a tick: the scene's own work for a picture. */
  drawOnly(n: number): number {
    const state = need().state;
    for (let i = 0; i < n; i++) scene.draw(state, (i % 8) / 8);
    return n;
  },
  /** `n` pictures drawn and put on the canvas, each waited for. */
  drawAndRender(n: number): number {
    const state = need().state;
    for (let i = 0; i < n; i++) {
      scene.draw(state, (i % 8) / 8);
      stage.renderer.render(top);
      finish(stage);
    }
    return n;
  },
  /** An empty call, so the still script can take the cost of a call into the page out of its times. */
  nothing(n: number): number {
    return n;
  },
  standIns: () => scene.standIns(),
};

declare global {
  interface Window { sceneDev: typeof sceneDev }
}
window.sceneDev = sceneDev;

// Opened by hand: ?scene=demo|cap&row=computer&diagnostic=standins&after=6
const q = new URLSearchParams(window.location.search);
if (q.has('scene')) {
  load(q.get('scene')!, q.get('row') ?? 'computer', Number(q.get('after') ?? 0));
  sceneDev.show(0.5, q.get('diagnostic') === 'standins' ? 'standins' : 'none');
}
