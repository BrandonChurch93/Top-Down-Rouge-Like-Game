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
import type { WebGLRenderer } from 'pixi.js';
import { createStage, finish } from '../../../core/renderer';
import { settingNumber } from '../../../data/index';
import { CAP_ROW_NAMES, STEER_GRID, buildModules, createSim, firstRideStart, viewOf } from '../../../sim/index';
import type { CapRowName, InputBody, Sim, State } from '../../../sim/index';
import { createLevelScene } from '../../../scenes/level/index';
import type { LevelView } from '../../../scenes/level/view';
import { levelId } from '../../../sim/contract/data';
import { ANY, enter, entered, frame, frameInfo, install, lay, leave, lookFor, packOf, paint, SHARED, unregister } from '../../index';
import type { WorldDoor } from '../../index';
import { PAINTED, installBodies } from '../../bodies/index';
import { deviceSide, holdSide } from '../load';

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
/** A committed replay ridden in the place of the page's own rider: its inputs by the step they were given at, its steps, and the steps played. Null: the page's rider. */
let stored: { inputs: Map<number, InputBody[]>; steps: number; played: number; checkpoints: { tick: number; hash: string }[] } | null = null;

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

/** The app's door (R8), once this page has asked for it: `install` of src/world/index.ts, as the app calls it at boot. */
let door: WorldDoor | null = null;

const sheetsLevel = {
  width, height,
  /**
   * A dev page laid over this one may change what the scene drew before it is rendered (flash.ts, the measure
   * of a flash made by the renderer from the key's own pixels). Null on every other page: nothing is changed.
   */
  between: null as ((top: Container, renderer: WebGLRenderer) => void) | null,
  /** Enter a pack: the test pack if none is named. */
  enter: (base: string, pack: string = PACK, mipmaps = false) => enter(pack, base, mipmaps),
  /** The painted bodies alone, with no door: their painters named (src/world/bodies/index.ts); the packs are then entered by name. */
  bodiesOnly: (): number => installBodies(),
  /**
   * The app's way in, whole: `install(base)` once, then the door's `enter` of the run's own level. Answers what
   * the door answered, the level and its pack, the loads that failed, and whether a painter answers for the ground.
   */
  async world(base: string): Promise<{ level: string; pack: string; ready: boolean; stood: boolean; faults: string[]; ground: boolean }> {
    const level = levelId(need().state.meta.level);
    door = install(base);
    const ready = await door.ready;
    const stood = await door.enter(level);
    return { level, pack: packOf(level), ready, stood, faults: [...door.faults()], ground: lookFor('ground', '', '') !== null };
  },
  /**
   * The device's largest picture as the loader reads it (WebGL's MAX_TEXTURE_SIZE). With a number, the loader is
   * held to that side first, as a device that draws no more would answer; with null it asks the device anew.
   */
  side(px?: number | null): number | null {
    if (px !== undefined) holdSide(px);
    return deviceSide();
  },
  /** The door's `leave` of the run's level, as the app calls it at a level's end. */
  worldLeave(): boolean {
    const level = levelId(need().state.meta.level);
    door?.leave(level);
    return entered(packOf(level));
  },
  /** The shared pack let go too (the door keeps it for the page's life): after it nothing painted is left. */
  // the door never lets the shared pack go; this page does, for the proof, and takes with it the two rows that
  // were named on the pack's frames without hanging on the pack (the field's numbers and, since MARKS 5, the
  // health mark: `installField` of src/world/marks/index.ts)
  leaveShared(): boolean { leave(SHARED); unregister('number', ANY, ANY); unregister('health', ANY, ANY); return entered(SHARED); },
  leave: (pack: string = PACK) => leave(pack),
  entered: (pack: string = PACK) => entered(pack),
  /** The painted bodies named, and how many bodies of the run each look has now, with whether a painter answers for it. */
  bodies(): { named: number; packs: string[]; looks: Record<string, { count: number; painted: boolean }> } {
    const looks: Record<string, { count: number; painted: boolean }> = {};
    for (const e of need().state.enemies) {
      const l = (looks[e.body] ??= { count: 0, painted: lookFor('enemy', e.body, e.form) !== null });
      l.count++;
    }
    return { named: PAINTED.length, packs: [...new Set(PAINTED.map((b) => b.pack))], looks };
  },
  /** How many times a painter of this page was asked since the last call. */
  asked(): number { const n = asked; asked = 0; return n; },
  /** Start a run of the real rules in this window's view. */
  startRun(row: string, seed: number): { w: number; h: number } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    run = createSim({ ...firstRideStart(), view: viewOf(width / height) }, seed, row as CapRowName, buildModules());
    stored = null;
    scene.reset();
    return { w: run.state.view.w, h: run.state.view.h };
  },
  /**
   * Start a committed replay (the whole file `sim.replay()` gave) in the place of the page's rider: its own
   * start, seed and cap row, its inputs given at the steps they were recorded at (tools/lib/replay-run.mjs,
   * playFile, does the same headless). The file's view must be this window's.
   */
  startReplay(file: { start: Parameters<typeof createSim>[0]; seed: number; capRow: string; buildCommit?: string; steps: number; inputs: (InputBody & { tick: number })[]; checkpoints: { tick: number; hash: string }[] }): { w: number; h: number; steps: number } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(file.capRow)) throw new Error(`There is no cap row "${file.capRow}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    const view = viewOf(width / height);
    if (file.start.view.w !== view.w || file.start.view.h !== view.h) throw new Error(`The replay's view is ${file.start.view.w} x ${file.start.view.h} L, this window's ${view.w} x ${view.h} L`);
    run = createSim(file.start, file.seed, file.capRow as CapRowName, buildModules(), { buildCommit: file.buildCommit ?? '' });
    const inputs = new Map<number, InputBody[]>();
    for (const { tick, ...body } of file.inputs) inputs.set(tick, [...(inputs.get(tick) ?? []), body as InputBody]);
    stored = { inputs, steps: file.steps, played: 0, checkpoints: file.checkpoints.map((c) => ({ tick: c.tick, hash: c.hash })) };
    scene.reset();
    return { w: run.state.view.w, h: run.state.view.h, steps: file.steps };
  },
  /**
   * Where in a replay a body of `form` is in the act `state`: the file played once more with no scene and no
   * picture, each such act once (its body, its card, the ticks of the rules' clock it lasts). A tool rides to
   * these and looks only there.
   */
  actsIn(file: { start: Parameters<typeof createSim>[0]; seed: number; capRow: string; steps: number; inputs: (InputBody & { tick: number })[] }, form: string, state: string): { id: number; body: string; card: string; since: number; until: number }[] {
    const sim = createSim(file.start, file.seed, file.capRow as CapRowName, buildModules());
    const inputs = new Map<number, InputBody[]>();
    for (const { tick, ...body } of file.inputs) inputs.set(tick, [...(inputs.get(tick) ?? []), body as InputBody]);
    const out: { id: number; body: string; card: string; since: number; until: number }[] = [];
    const told = new Set<string>();
    for (let played = 0; played < file.steps && sim.state.run.end === null; played++) {
      sim.step(inputs.get(played) ?? []);
      for (const e of sim.state.enemies) {
        if (e.form !== form || !e.act || e.act.state !== state) continue;
        const key = `${e.id}:${e.act.since}`;
        if (told.has(key)) continue;
        told.add(key);
        out.push({ id: e.id, body: e.body, card: e.act.card, since: e.act.since, until: e.act.until });
      }
    }
    return out;
  },
  /** The replay's checkpoints against the run's own so far: how many the run has passed, and how many of them are the file's (same tick, same hash). */
  held(): { passed: number; equal: number; of: number } | null {
    if (stored === null) return null;
    const mine = need().state.log.checkpoints;
    let equal = 0;
    for (let i = 0; i < mine.length; i++) if (stored.checkpoints[i] && stored.checkpoints[i].tick === mine[i].tick && stored.checkpoints[i].hash === mine[i].hash) equal++;
    return { passed: mine.length, equal, of: stored.checkpoints.length };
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
      if (stored !== null && stored.played >= stored.steps) { end = 'replayEnd'; break; }
      const report = sim.step(stored !== null ? stored.inputs.get(stored.played++) ?? [] : inputs(sim.state, hz));
      scene.tick(sim.state, report.events);
    }
    return { end, clockS: sim.state.clock.tick / hz, enemies: sim.state.enemies.length, tick: sim.state.clock.tick };
  },
  /** One picture on the canvas; what the scene's view counted for it. */
  show(alpha: number): { parts: number; pool: number; dynamicShapes: number; pictures: number; standIns: number; standInIds: string[] } {
    scene.setDiagnostic('none');
    scene.draw(need().state, alpha);
    sheetsLevel.between?.(top, stage.renderer);
    stage.renderer.render(top);
    finish(stage);
    const ids = scene.standIns().map((s) => s.id);
    return { ...(scene as LevelView).counts(), standIns: ids.length, standInIds: ids };
  },
  /**
   * For the measure of mipmaps alone: the view of the run's state set to a zoom of the rules' camera (the
   * view's sides grow by it, as at a boss's ring). It changes the state, so nothing is ridden after it.
   */
  zoomTo(zoom: number): number {
    const v = need().state.view;
    v.w = (v.w / v.zoom) * zoom;
    v.h = (v.h / v.zoom) * zoom;
    v.zoom = zoom;
    return settingNumber('boss_camera_max_zoom_out');
  },
  /** How a frame's sheet stands on the card: its mipmap levels and its filtering, as PixiJS holds them. */
  sheetOf(name: string): { width: number; height: number; mipLevels: number; mipmaps: boolean; scaleMode: string; mipmapFilter: string } | null {
    const t = frame(name);
    if (!t) return null;
    const src = t.source;
    return { width: src.pixelWidth, height: src.pixelHeight, mipLevels: src.mipLevelCount, mipmaps: src.autoGenerateMipmaps, scaleMode: String(src.style.scaleMode), mipmapFilter: String(src.style.mipmapFilter) };
  },
  /** `n` pictures of one tick, the draw's alpha stepping from 0 toward 1: bodies moving by parts of a pixel. */
  steps(n: number): string[] {
    const out: string[] = [];
    for (let i = 0; i < n; i++) out.push(sheetsLevel.png(i / n));
    return out;
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha: number): string {
    sheetsLevel.show(alpha);
    return canvas.toDataURL('image/png');
  },
};
declare global { interface Window { sheetsLevel: typeof sheetsLevel } }
window.sheetsLevel = sheetsLevel;
