// The dev page of the lands' floors (lands.ts): the demo state of the scene, or the rider alone, on the floor
// of a land, through the scene on the one render path of the build, for dev/lands-still.mjs.
//
// STAND-IN OF THE WIRING: until the lead's T21 LANDED the scene's own files are not edited, so the draw table
// has no row for a land's floor and the model no word for the land. This page puts the floor's row into the
// table itself, here and nowhere else, for the land it is asked for; the first land keeps the table's own row.
// The game draws no land's floor until the row and the model's word are wired in table.ts and model.ts.
// It reads no clock.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { levels } from '../../../data/index';
import type { State } from '../../../sim/index';
import type { SceneDiagnostic } from '../../../contracts/level-scene';
import { createLevelScene } from '../index';
import { hasLandFloor, landFloorParts } from '../lands';
import { groundParts, groundStandIn } from '../parts';
import { DRAW_TABLE } from '../table';
import type { LevelView } from '../view';
import { demoScene } from './demo-state';

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
const firstRow = DRAW_TABLE.ground;
let shown: State | null = null;

/** The demo state on the floor of a land; `bare`: the rider alone on it, with nothing else on the ground. */
function load(code: string, bare: boolean): { land: string; standIn: string; parts: string[]; enemies: number; hazards: number } {
  if (!levels.some((l) => l.code === code)) throw new Error(`There is no land "${code}": the lands are ${levels.map((l) => l.code).join(', ')}`);
  DRAW_TABLE.ground = hasLandFloor(code) ? { standIns: [groundStandIn(code)], parts: (it, s) => landFloorParts({ ...it, look: code }, s) } : firstRow;
  const dev = demoScene(width / height, 'computer');
  const state = dev.state;
  if (bare) {
    state.enemies.length = 0;
    state.hazards.length = 0;
    state.field.gems.length = 0;
    state.field.coins.length = 0;
    state.field.pickups.length = 0;
    state.field.chests.length = 0;
    state.field.props.length = 0;
    if (state.field.solids) state.field.solids.length = 0;
    state.boss = null;
  }
  scene.reset();
  const tick = state.clock.tick;
  state.clock.tick = dev.firstTick;
  scene.tick(state, []);
  state.clock.tick = tick;
  scene.tick(state, bare ? [] : dev.events);
  shown = state;
  return { land: code, standIn: groundStandIn(code), parts: groundParts(code), enemies: state.enemies.length, hazards: state.hazards.length };
}

const landsDev = {
  width, height,
  lands: (): string[] => levels.map((l) => l.code!),
  load,
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha: number, diagnostic: SceneDiagnostic): { png: string; parts: number; pool: number } {
    if (!shown) throw new Error('No land is loaded: call landsDev.load first');
    scene.setDiagnostic(diagnostic);
    scene.draw(shown, alpha);
    stage.renderer.render(top);
    finish(stage);
    const counts = (scene as LevelView).counts();
    return { png: canvas.toDataURL('image/png'), parts: counts.parts, pool: counts.pool };
  },
};

declare global {
  interface Window { landsDev: typeof landsDev }
}
window.landsDev = landsDev;

// Opened by hand: ?land=LA2&bare=1&diagnostic=standins
const q = new URLSearchParams(window.location.search);
if (q.has('land')) {
  load(q.get('land')!, q.has('bare'));
  landsDev.png(0.5, q.get('diagnostic') === 'standins' ? 'standins' : 'none');
}
