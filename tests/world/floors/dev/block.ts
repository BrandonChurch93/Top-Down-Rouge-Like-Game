// The dev page of THE BATTLEMENT GARGOYLE'S FALLEN BLOCK, a working look for one sheet (the lead's mail of
// Dec 5, 2026, 3:59 AM MT: "a sheet to me first on land 1's floor, wide and upright phone at 100 and 300
// percent, beside the plan's words for it").
//
// The scene of the build (createLevelScene) on the one render path of the build, shown a run of the real rules
// started at the gargoyle's level of the first land (level 4) and ridden by inputs alone. The knight, the floor
// and the camera are the rules' own.
//
// STAND-INS OF THIS PAGE, each read back from the DRAWN picture by the sheet's script and never from the copy:
//   `blocks()`  no body of the gargoyle is in the game and the scene of this tree lists no barrier of the
//               field, so the scene is shown a COPY of the state in which the level's own list of solids
//               holds, beside its own, a round solid of the class `barrier` at each place asked, of the radius
//               the rules raise the block with (src/sim/boss/skylord.ts l.184: half the kit card S2's
//               `Strike.across_L`, read by its name); the scene lists it as an item `solid` of the look
//               `barrier`, which is the line the scene's builder names for its round T47. The copy holds no
//               enemy and no danger mark. The rules' state is not touched. For the eye to compare, the same
//               copy may hold solid props of the land's own classes beside the block (`beside`), which the
//               game's own painter draws.
//   `marks`     ONCE, FOR THE EYE (the lead's word of Dec 5, 2026, 5:15 AM MT: "the block ONCE inside a fight's
//               marks (a ring and a lane over it, stand-ins said)"): the same copy may hold two hazards in their
//               tell, laid by the page and made by no rule: a lane of the Swoop's own mark word that ends at
//               the block, and a ring band of the Call's that passes over it. Their sizes are the page's, in
//               the block's radius; the game's own painter of the marks draws them.
//   the painter: the working painter of block-look.ts, registered by this page for (`solid`, `barrier`) from
//               a pack of its own under out/. Which piece a block wears is the page's switch, by the solid's id.
// The page reads no clock. No part of the built site.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../../src/core/renderer';
import { levels, settingNumber } from '../../../../src/data/index';
import { kitNumber } from '../../../../src/data/views';
import { CAP_ROW_NAMES, STEER_GRID, buildModules, createSim, firstRideStart, viewOf } from '../../../../src/sim/index';
import type { CapRowName, InputBody, Sim, State } from '../../../../src/sim/index';
import type { Bounds, Hazard, Solid } from '../../../../src/sim/contract/types';
import { createLevelScene } from '../../../../src/scenes/level/index';
import type { LevelView } from '../../../../src/scenes/level/view';
import { levelId } from '../../../../src/sim/contract/data';
import { ANY, enter, frameInfo, install, lookFor, register } from '../../../../src/world/index';
import type { WorldDoor } from '../../../../src/world/index';
import { hudTopShareOf } from '../../../../src/ui/hud-top';
import { referenceWindow, textScales } from '../../../../src/ui/window-rule';
import { BLOCK, fallenBlock } from './block-look';
import type { BlockShow } from './block-look';

const PER_CENT = 100;
/** The pack of the working pictures (assets-src/walls-la1/block.py, part.json). */
const BLOCK_PACK = 'blockdev';
/** The class of a solid another module laid for a time (src/sim/contract/types.ts, Barrier). */
const BARRIER = 'barrier';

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
let shown: State | null = null;
/** The page's switch: which piece the solid of an id wears, whether the plan's shadow lies under it, and what was laid at the last picture. */
const worn = { by: new Map<number, BlockShow>(), shadow: true, laid: 0, items: 0 };

function need(): Sim {
  if (!run) throw new Error('No run is started: call blockDev.startRun first');
  return run;
}
function now(): State {
  return shown ?? need().state;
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

/** The top HUD strip as the app sends it to the rules (src/app/core.ts, viewNow), a share of this window's height at the first Text size. */
function strip(): number {
  return hudTopShareOf(referenceWindow('the dev page', { width, height }), textScales()[0]! * PER_CENT);
}

/** The radius the rules raise the gargoyle's block with (src/sim/boss/skylord.ts l.184, `blockR`). */
function blockR(): number {
  return kitNumber('S2', 'Strike', 'across_L') / 2;
}

function report(): { clockS: number; tick: number; x: number; y: number; facing: number; radius: number; enemies: number } {
  const st = need().state;
  return { clockS: st.clock.tick / settingNumber('sim_step_hz'), tick: st.clock.tick, x: st.rider.pos.x, y: st.rider.pos.y, facing: st.rider.facing, radius: settingNumber('rider_body_radius_L'), enemies: st.enemies.length };
}

const blockDev = {
  width, height,
  /** Start a run of the real rules at the level `number` of the first land, in this window's view, the knight kept alive (the rules' test switch). */
  startRun(row: string, seed: number, number: number): { level: string; view: { w: number; h: number }; bounds: Bounds | null; keptAlive: boolean } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    const level = levelId({ land: levels[0]!.number, level: number });
    run = createSim({ ...firstRideStart(), level, view: viewOf(width / height, undefined, strip()), keptAlive: true }, seed, row as CapRowName, buildModules());
    shown = null;
    scene.reset();
    const b = run.state.field.bounds;
    return { level, view: { w: run.state.view.w, h: run.state.view.h }, bounds: b ? { ...b } : null, keptAlive: run.state.meta.start.keptAlive === true };
  },
  /** `n` ticks of the rules, the knight steered by (x, y) of the steer's grid (nothing: standing). */
  ticks(n: number, sx = 0, sy = 0): ReturnType<typeof report> {
    const sim = need();
    for (let i = 0; i < n && sim.state.run.end === null; i++) {
      const steer: InputBody[] = [{ type: 'steer', x: Math.round(sx * STEER_GRID) + 0, y: Math.round(sy * STEER_GRID) + 0 }];
      const made = sim.step(overlayInputs(sim.state) ?? steer);
      scene.tick(sim.state, made.events);
    }
    shown = null;
    return report();
  },
  /** The level's own solids within `reachL` of the knight. Read only. */
  solidsNear(reachL: number): { id: number; class: string; x: number; y: number; r: number }[] {
    const st = need().state;
    const p = st.rider.pos;
    return (st.field.solids ?? []).filter((s) => Math.hypot(s.shape.x - p.x, s.shape.y - p.y) <= reachL).map((s) => ({ id: s.id, class: s.class, x: s.shape.x, y: s.shape.y, r: s.shape.r }));
  },
  /** The app's way in, whole, and the page's own pack and painter about it (see the head of the file). */
  async world(base: string, blockBase: string): Promise<{ level: string; ready: boolean; stood: boolean; block: boolean; faults: string[]; frames: boolean; before: boolean; blockR: number }> {
    const level = levelId(need().state.meta.level);
    door = install(base);
    const ready = await door.ready;
    const stood = await door.enter(level);
    const block = await enter(BLOCK_PACK, blockBase);
    const before = lookFor('solid', BARRIER, '') !== null;
    register('solid', BARRIER, ANY, (item, sink) => {
      worn.items++;
      const show = worn.by.get(item.id);
      if (show !== undefined) worn.laid += fallenBlock(sink, item.x, item.y, item.size, show, worn.shadow);
    });
    const frames = [...BLOCK.blocks, ...BLOCK.heaps].every((n) => frameInfo(`${BLOCK.part}/${n}`) !== null);
    return { level, ready, stood, block, faults: [...door.faults()], frames, before, blockR: blockR() };
  },
  /**
   * A STAND-IN (see the head of the file): the scene is shown a copy of the state with a round solid of the
   * class `barrier` at each place of `lay`, wearing the piece named. `false`: the run's own state again.
   */
  blocks(lay: { x: number; y: number; show: BlockShow; beside?: 'small' | 'medium' }[] | false, shadow = true, marks?: { at: { x: number; y: number }; laneL: number; ringFromL: number; tellTicks: number }): { ids: number[]; r: number; marks: number } {
    const st = need().state;
    worn.by.clear();
    worn.shadow = shadow;
    if (lay === false) { shown = null; scene.tick(st, []); return { ids: [], r: blockR(), marks: 0 }; }
    const own = st.field.solids ?? [];
    let next = own.reduce((m, s) => Math.max(m, s.id), 0) + 1;
    const r = blockR();
    const more: Solid[] = lay.map((b) => {
      const id = next++;
      // `beside`: a solid prop of the land, of the rules' own radius, laid by the page for the eye to compare (the game's own painter draws it).
      if (b.beside !== undefined) return { id, class: b.beside, shape: { kind: 'circle', x: b.x, y: b.y, r: settingNumber(b.beside === 'small' ? 'prop_small_radius_L' : 'prop_medium_radius_L') } } as Solid;
      worn.by.set(id, b.show);
      return { id, class: BARRIER, shape: { kind: 'circle', x: b.x, y: b.y, r } } as Solid;
    });
    // `marks`, a stand-in (see the head of the file): a lane that ends at the place and a ring band over it, half told.
    const hazards: Hazard[] = [];
    if (marks !== undefined) {
      const tick = st.clock.tick;
      const told = { ownerId: -1, owner: 'boss' as const, class: 'Heavy' as const, phase: 'tell' as const, liveAt: tick + marks.tellTicks, endAt: tick + marks.tellTicks + 1, once: false, own: {} };
      const lane = { kind: 'box' as const, x: marks.at.x - marks.laneL / 2, y: marks.at.y, hx: marks.laneL / 2, hy: 0, w: r };
      const ring = { kind: 'ring' as const, x: marks.at.x, y: marks.at.y + marks.ringFromL, rInner: marks.ringFromL - r, rOuter: marks.ringFromL + r };
      let hid = st.hazards.reduce((m, h) => Math.max(m, h.id), 0) + 1;
      hazards.push({ ...told, id: hid++, attack: 'Swoop', shape: lane, mark: { kind: 'stampede', shape: lane, from: tick - marks.tellTicks } });
      hazards.push({ ...told, id: hid++, attack: 'Call', shape: ring, mark: { kind: 'ring', shape: ring, from: tick - marks.tellTicks } });
    }
    shown = { ...st, field: { ...st.field, solids: [...own, ...more] }, enemies: [], hazards } as State;
    scene.tick(shown, []);
    return { ids: [...worn.by.keys()], r, marks: hazards.length };
  },
  /** The view the next picture is drawn in. Read only. */
  viewNow(): { x: number; y: number; w: number; h: number; zoom: number; pxPerL: number } {
    const v = now().view;
    return { x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom, pxPerL: Math.max(width / v.w, height / v.h) };
  },
  /** One picture on the canvas at the whole tick (alpha 1 unless told), and what was laid. */
  show(alpha = 1): { parts: number; pictures: number; standIns: string[]; items: number; blockPictures: number; shake: { x: number; y: number; roll: number } } {
    scene.setDiagnostic('none');
    worn.laid = 0; worn.items = 0;
    scene.draw(now(), alpha);
    stage.renderer.render(top);
    finish(stage);
    const counts = (scene as LevelView).counts();
    const s = (scene as LevelView).shake();
    return { parts: counts.parts, pictures: counts.pictures, standIns: scene.standIns().map((x) => x.id), items: worn.items, blockPictures: worn.laid, shake: { x: s.x, y: s.y, roll: s.roll } };
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha = 1): string {
    blockDev.show(alpha);
    return canvas.toDataURL('image/png');
  },
};
declare global { interface Window { blockDev: typeof blockDev } }
window.blockDev = blockDev;
