// The dev page of the map walls (kit/addenda/016-the-hold-under-the-strip.md, rule 6; the lead's order of
// Dec 4, 2026, 1:06 AM MT: "draw the sheet on a dev page of your own over that commit"). The scene of the
// build (createLevelScene) on the one render path of the build, shown a run of the real rules started at the
// first land's first Walled Courtyard and ridden by inputs alone toward a place the caller names.
//
// The walls come from the scene's own list: the scene lays each wall as a solid of the look it names for a
// map wall (SCENE 32 rev 2, e5d63234 on the scene's branch: MAP_WALL, MAP_WALL_IDS, mapWallDepths of
// src/scenes/level/kinds.ts). Those names are read from the scene here and nothing of them is typed; on a
// tree that has no SCENE 32 the page says so and stops. The page names the WORKING painter of
// src/world/floors/walls.ts for a pack of its own (packed by walls-still.mjs into out/, never into
// public/assets/): nothing of it is in the game, the pack or the register.
//
// THE CAMERA OF THE STILL IS THE PAGE'S: the hold of addendum 016, rule 1 (the wall's inner face
// `camera_wall_overscan_L` under the strip's lower side on the strip's side, inside the window's edge on the
// other three) is not in the rules of this tree, so `hold()` shows the scene a copy of the state whose view
// alone is moved to that place. The state of the run is not changed. What the still then shows is read back
// from the drawn picture by assets-src/walls-la1/proof.py, never from this copy.
// The page reads no clock. No part of the built site.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../../src/core/renderer';
import { levels, planTable, settingNumber } from '../../../../src/data/index';
import { CAP_ROW_NAMES, STEER_GRID, buildModules, createSim, firstRideStart, viewOf } from '../../../../src/sim/index';
import type { CapRowName, InputBody, Sim, State } from '../../../../src/sim/index';
import type { Bounds } from '../../../../src/sim/contract/types';
import { createLevelScene } from '../../../../src/scenes/level/index';
import * as sceneKinds from '../../../../src/scenes/level/kinds';
import type { LevelView } from '../../../../src/scenes/level/view';
import { levelId } from '../../../../src/sim/contract/data';
import type { WorldItem } from '../../../../src/contracts/world';
import { ANY, enter, install, lookFor, packOf, paint, register, unregister } from '../../../../src/world/index';
import type { WorldDoor } from '../../../../src/world/index';
import { hudRowShare, hudTopShareOf } from '../../../../src/ui/hud-top';
import { layoutWindow, referenceWindow, textScales } from '../../../../src/ui/window-rule';
import { MAP_WALL_FOOT, groundOf, wallPainter } from '../../../../src/world/floors/walls';
import { DECK } from '../../../../src/world/floors/look';
import { PART as FLOOR_PART } from '../../../../src/world/floors/layout';
import type { Hazard } from '../../../../src/sim/contract/types';
import type { WorldPainter, WorldSink } from '../../../../src/contracts/world';
import type { WallSide } from '../../../../src/world/floors/walls';

/** The plan's word for the walled square (GAME-PLAN-systems.md l.441, l.450; BALANCE-feel.md l.305). */
const COURTYARD = 'Walled Courtyard';
/** The plan's word for the map that is open along x and walled above and below (GAME-PLAN-systems.md l.443, l.450; BALANCE-feel.md l.306). */
const BRIDGE = 'Bridge';
/** The part of the working pictures (assets-src/walls-la1/part.json, in the land's pack since BUILD-47). */
const WALLS_PART = 'walls-la1';

/** A share as the per cent the Text size is asked in (a unit, no number of the game). */
const PER_CENT = 100;

type Depths = Record<WallSide, number>;
/** The scene's names for a map wall, read from src/scenes/level/kinds.ts as SCENE 32 rev 2 wrote them. */
interface SceneWalls {
  MAP_WALL: string;
  MAP_WALL_IDS: Record<WallSide, number>;
  mapWallDepths(b: Bounds, view: State['view'], out: Depths): Depths;
}
function sceneWalls(): SceneWalls {
  const k = sceneKinds as unknown as Partial<SceneWalls>;
  if (typeof k.MAP_WALL !== 'string' || !k.MAP_WALL_IDS || typeof k.mapWallDepths !== 'function') throw new Error('SCENE 32 is not on this tree: src/scenes/level/kinds.ts has no MAP_WALL, MAP_WALL_IDS and mapWallDepths (the scene\'s branch, e5d63234)');
  return k as SceneWalls;
}

/** The number of the first level whose map shape is `shape` (the Courtyard, the Bridge), from the plan's table. */
function firstOfShape(shape: string): number {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'));
  if (!table) throw new Error('the plan has no table of the map shapes (GAME-PLAN-systems.md, How the ten levels differ)');
  const row = table.rows.find((r) => r[table.header.indexOf('Map shape')] === shape);
  if (!row) throw new Error(`the plan's table of the map shapes has no ${shape}`);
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
/** The state the scene is shown: the run's own, or the copy `hold()` made. */
let shown: State | null = null;
/** The walls the working painter was handed at the last picture, and how many of them carried the legal ground (R80). */
const seen = { walls: 0, carried: 0 };

/**
 * THE ORDER OF A WALL AMONG THE MARKS, A STAND-IN OF THIS PAGE (the lead's ruling of Dec 4, 2026, 1:25 PM MT: the
 * wall is cut at its face line into WALL and FOOT; the scene lists the feet UNDER the marks, kit/REQUESTS.md R116,
 * and the wall after the marks, R99). The tree this page runs on lists a map's wall before the marks and holds
 * neither R99 nor R116, so the page lays the two orders itself, with the game's own two painters and the scene's
 * own items, and a sheet reads what came of it back from the DRAWN picture alone:
 *   'tree'    as the tree lists it: the wall's painter at the wall's place in the list;
 *   'none'    no wall and no foot;
 *   'wall'    the wall's painter alone, at the wall's place (a sheet reads the face line from it);
 *   'before'  R99 as it rode before the cut: after the last mark of the picture the foot and then the wall, which
 *             joined are the piece as it was (assets-src/walls-la1/make.json, feet, joined_equal);
 *   'after'   R116 and R99 with the cut: the foot at the wall's place in the list (after the ground, before every
 *             mark), the wall after the last mark.
 * "After the last mark" is told by a count: the picture is listed once to count its marks (the kinds `hazard` and
 * `warning`, the marks' painter's two rows of the ground), then drawn. A picture with no mark has no such place.
 *   'under'   R116 on a tree that holds R99 (the scene lists a map's wall after the marks, and its foot not yet):
 *             the feet right after the ground's own painter, under everything listed after the ground, and the
 *             wall's painter at the wall's place in the list. The walls are those of the counting pass.
 */
type WallOrder = 'tree' | 'none' | 'wall' | 'before' | 'after' | 'under';
const order = { mode: 'tree' as WallOrder, counting: false, marks: 0, at: 0, walls: [] as WorldItem[], feet: [] as WorldItem[], hidden: new Set<number>(), laidAfter: 0 };

/**
 * A MEND OF THE DECK'S LOOK ON TRIAL, A STAND-IN OF THIS PAGE (the lead's ruling of Dec 4, 2026, 1:01 PM MT: "B as
 * it is beside your two mends by script ... the deck's earth darker under the slabs"): the colour the worn earth
 * UNDER a group of paving is multiplied by, or null (the game's own look). Nothing of it is in look.ts: the page
 * tells such a patch in what the game's painter of the ground lays (layout.ts, lay: the patch, then its slabs at
 * the same place) and hands it on with this colour. What came of it is read from the DRAWN picture.
 */
const trial = { earth: null as number | null, darkened: 0 };
const FLOOR_UNDER = new Set((DECK.paving?.under ?? []).map((n) => `${FLOOR_PART}/${n}`));
const FLOOR_SLABS = new Set((DECK.paving?.frames ?? []).map((n) => `${FLOOR_PART}/${n}`));
type PictureWords = Parameters<WorldSink['picture']>;
function darkerEarth(sink: WorldSink, colour: number): { sink: WorldSink; end: () => void } {
  let held: PictureWords | null = null;
  const flush = (next: PictureWords | null): void => {
    if (held === null) return;
    if (next !== null && FLOOR_SLABS.has(next[0]) && next[1] === held[1] && next[2] === held[2]) { held[6] = colour; trial.darkened++; }
    sink.picture(...held);
    held = null;
  };
  const picture = (...words: PictureWords): void => {
    flush(words);
    if (FLOOR_UNDER.has(words[0])) held = words; else sink.picture(...words);
  };
  const wrapped = new Proxy(sink, {
    get(target, name) {
      if (name === 'picture') return picture;
      const value: unknown = Reflect.get(target, name);
      if (typeof value !== 'function') return value;
      return (...words: unknown[]): unknown => { flush(null); return (value as (...w: unknown[]) => unknown).apply(target, words); };
    },
  });
  return { sink: wrapped, end: () => flush(null) };
}

function need(): Sim {
  if (!run) throw new Error('No run is started: call wallsDev.startRun first');
  return run;
}
function ground(): Bounds {
  const b = need().state.field.bounds;
  if (!b) throw new Error('the field of this level holds no bounds (State.field.bounds): it is no walled map');
  return b;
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

/**
 * The top HUD strip as the app sends it to the rules (src/app/core.ts, viewNow; src/ui/hud-top.ts: the row
 * with the boss's block as composed), a share of this window's height at the first Text size; and the top
 * row alone, which is what stands on the screen outside a fight (the rules never read it).
 */
function composedShares(): { strip: number; row: number } {
  const win = referenceWindow('the dev page', { width, height });
  const pct = textScales()[0]! * PER_CENT;
  return { strip: hudTopShareOf(win, pct), row: hudRowShare(layoutWindow(win), pct) };
}

const wallsDev = {
  width, height,
  /** Start a run of the real rules at the first land's first Walled Courtyard (`bridge`: its first Bridge), in this window's view. */
  startRun(row: string, seed: number, bridge = false): { level: string; view: { w: number; h: number }; bounds: Bounds } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    sceneWalls();
    const level = levelId({ land: levels[0]!.number, level: firstOfShape(bridge ? BRIDGE : COURTYARD) });
    run = createSim({ ...firstRideStart(), level, view: viewOf(width / height, undefined, composedShares().strip) }, seed, row as CapRowName, buildModules());
    shown = null;
    scene.reset();
    return { level, view: { w: run.state.view.w, h: run.state.view.h }, bounds: { ...ground() } };
  },
  /**
   * Ride from where the knight stands toward a place `inX`, `inY` L inside the legal ground's upper corner
   * (the lesser y; `lower`: the lower corner, of the greater y; `right`: of the greater x, else of the lesser x), until he is `nearL` from it or `seconds` of the
   * rules' clock are over; the scene is ticked with every step's events, as the app ticks it. The three
   * lengths and the seconds are the rider's way, no number of the game.
   */
  rideToCorner(inX: number, inY: number, nearL: number, seconds: number, right = false, lower = false): { end: string; clockS: number; enemies: number; tick: number; x: number; y: number } {
    const b = ground();
    const edge = right ? b.x1 : b.x0;
    const bound = lower ? b.y1 : b.y0;
    if (edge === null || bound === null) throw new Error('the legal ground has no such corner');
    return wallsDev.rideTo({ x: right ? edge - inX : edge + inX, y: lower ? bound - inY : bound + inY }, nearL, seconds);
  },
  /**
   * The Bridge's ride (its ground is open along x: Bounds, null): from where the knight stands `alongX` L
   * along the way and to `inY` L inside the upper wall (`lower`: the lower wall). The lengths are the
   * rider's way, no number of the game.
   */
  rideAlong(alongX: number, inY: number, nearL: number, seconds: number, lower = false): { end: string; clockS: number; enemies: number; tick: number; x: number; y: number } {
    const b = ground();
    const bound = lower ? b.y1 : b.y0;
    if (bound === null) throw new Error('the legal ground has no such wall');
    return wallsDev.rideTo({ x: need().state.rider.pos.x + alongX, y: lower ? bound - inY : bound + inY }, nearL, seconds);
  },
  /** Ride toward `goal` until the knight is `nearL` from it or `seconds` of the rules' clock are over. */
  rideTo(goal: { x: number; y: number }, nearL: number, seconds: number): { end: string; clockS: number; enemies: number; tick: number; x: number; y: number } {
    const sim = need();
    const hz = settingNumber('sim_step_hz');
    let end = 'stepCap';
    for (let steps = 0; steps < 2 * seconds * hz; steps++) {
      if (sim.state.run.end !== null) { end = 'runOver'; break; }
      const p = sim.state.rider.pos;
      const left = Math.hypot(goal.x - p.x, goal.y - p.y);
      if (left <= nearL) { end = 'reached'; break; }
      if (sim.state.clock.tick >= seconds * hz) { end = 'clock'; break; }
      const answer = overlayInputs(sim.state);
      // `+ 0` so that no minus zero goes into an input.
      const steer: InputBody[] = [{ type: 'steer', x: Math.round(((goal.x - p.x) / left) * STEER_GRID) + 0, y: Math.round(((goal.y - p.y) / left) * STEER_GRID) + 0 }];
      const report = sim.step(answer ?? steer);
      scene.tick(sim.state, report.events);
    }
    shown = null;
    return { end, clockS: sim.state.clock.tick / hz, enemies: sim.state.enemies.length, tick: sim.state.clock.tick, x: sim.state.rider.pos.x, y: sim.state.rider.pos.y };
  },
  /**
   * The page's camera (see the head of the file): the scene is shown a copy of the state whose view stands
   * where addendum 016, rule 1 holds it at an upper corner (`right`: of the greater x, else of the lesser x). `strip`: true, the
   * hold of rule 1 (the face `camera_wall_overscan_L` under the strip's lower side); false, the hold as the
   * rules of this tree have it (the face that far inside the window's edge on every side). `middle`: the
   * view's middle on the upper wall's middle, where the Courtyard's gate stands (game-plan/BALANCE-feel.md
   * l.307: "centred on its four walls"), the hold of rule 1 kept across.
   * Gives the places in L and in the picture's pixels as the page laid them: STATED until read from the still.
   */
  hold(strip: boolean, right = false, middle = false): { view: { x: number; y: number; w: number; h: number; zoom: number }; pxPerL: number; stripL: number; rowL: number; overscanL: number; depths: Depths; shake: { x: number; y: number; roll: number; amplitudeL: number }; laid: { stripLowerPx: number; rowLowerPx: number; faceTopPx: number; faceLeftPx: number; wallTopShownL: number; wallLeftShownL: number } } {
    const sim = need();
    const b = ground();
    const edge = right ? b.x1 : b.x0;
    if (edge === null || b.y0 === null) throw new Error('the legal ground has no such upper corner');
    const v = sim.state.view;
    const overscanL = settingNumber('camera_wall_overscan_L');
    const stripL = v.base.hudTop * v.zoom;
    const rowL = composedShares().row * v.h;
    const view = { ...v, base: { ...v.base }, x: middle && b.x0 !== null && b.x1 !== null ? (b.x0 + b.x1) / 2 : right ? edge + overscanL - v.w / 2 : edge - overscanL + v.w / 2, y: b.y0 - overscanL - (strip ? stripL : 0) + v.h / 2 };
    shown = { ...sim.state, view };
    // The scene takes a view at a tick; shown the same tick again it has no view of the tick before and draws this one whole.
    scene.tick(shown, []);
    const pxPerL = Math.max(width / view.w, height / view.h);
    const depths = sceneWalls().mapWallDepths(b, view, { x0: 0, x1: 0, y0: 0, y1: 0 });
    const topL = view.y - view.h / 2, leftL = view.x - view.w / 2;
    return {
      view: { x: view.x, y: view.y, w: view.w, h: view.h, zoom: view.zoom }, pxPerL, stripL, rowL, overscanL, depths: { ...depths },
      // The scene's own shake of this tick (the drawing's: it moves and rolls the whole picture about its centre), so that a still can be read against it.
      shake: (scene as LevelView).shake(),
      laid: { stripLowerPx: stripL * pxPerL, rowLowerPx: rowL * pxPerL, faceTopPx: (b.y0 - topL) * pxPerL, faceLeftPx: (edge - leftL) * pxPerL, wallTopShownL: b.y0 - topL, wallLeftShownL: right ? leftL + view.w - edge : edge - leftL },
    };
  },
  /** The app's way in, whole: `install(base)` once, then the door's `enter` of the run's own level. */
  async world(base: string): Promise<{ level: string; pack: string; ready: boolean; stood: boolean; faults: string[]; ground: boolean; wall: boolean }> {
    const level = levelId(need().state.meta.level);
    door = install(base);
    const ready = await door.ready;
    const stood = await door.enter(level);
    // The game's own painter of a map wall (since BUILD-47 the door names it: src/world/floors/solids.ts),
    // counted as it is handed its walls: the count rides on it and lays nothing of its own.
    const game = lookFor('solid', sceneWalls().MAP_WALL, '');
    const foot = lookFor('solid', sceneWalls().MAP_WALL, MAP_WALL_FOOT);
    if (game !== null) paint(packOf(level), 'solid', sceneWalls().MAP_WALL, ANY, (item, sink) => {
      if (order.counting) { order.feet.push({ ...item }); return; }
      seen.walls++;
      if (groundOf(item) !== null) seen.carried++;
      if (order.mode === 'tree' || order.mode === 'wall' || order.mode === 'under') { game(item, sink); return; }
      if (order.mode === 'none') return;
      // The scene's items are its own and are written again for the next thing listed: a copy is kept.
      order.walls.push({ ...item });
      if (order.mode === 'after' && foot !== null) foot({ ...item, form: MAP_WALL_FOOT } as WorldItem, sink);
    });
    // The marks' painter's two rows of the ground, each counted as it is handed a mark; after the last mark of
    // the picture the walls kept are laid (see `order`). A stand-in mark of this page that is hidden is listed
    // and counted and not painted, so the picture without it holds the wall at the same place of the order.
    const after = (inner: WorldPainter): WorldPainter => (item, sink: WorldSink) => {
      if (order.counting) { order.marks++; return; }
      if (!order.hidden.has(item.id)) inner(item, sink);
      order.at++;
      if (order.at !== order.marks || game === null) return;
      for (const w of order.walls) {
        if (order.mode === 'before' && foot !== null) foot({ ...w, form: MAP_WALL_FOOT } as WorldItem, sink);
        game(w, sink);
        order.laidAfter++;
      }
    };
    for (const kind of ['hazard', 'warning'] as const) {
      const inner = lookFor(kind, '', '');
      if (inner !== null) register(kind, ANY, ANY, after(inner));
    }
    // The game's own painter of the ground, with the page's two stand-ins about it (see `order`, 'under', and `trial`).
    const land = level.split('.')[0] ?? '';
    const floorOf = lookFor('ground', land, '');
    if (floorOf !== null) paint(packOf(level), 'ground', land, ANY, (item, sink) => {
      if (trial.earth === null) floorOf(item, sink);
      else { const dark = darkerEarth(sink, trial.earth); floorOf(item, dark.sink); dark.end(); }
      if (!order.counting && order.mode === 'under' && foot !== null) for (const w of order.feet) foot({ ...w, form: MAP_WALL_FOOT } as WorldItem, sink);
    });
    return { level, pack: packOf(level), ready, stood, faults: [...door.faults()], ground: lookFor('ground', '', '') !== null, wall: lookFor('solid', sceneWalls().MAP_WALL, '') !== null };
  },
  /**
   * The WORKING walls: the painter of src/world/floors/walls.ts named for the page's own pack and that pack
   * entered from `base`. The painter is handed which wall an item is (by the scene's ids); the legal ground
   * it reads from the item itself (R80: the scene's fill, a12e5224 on the scene's branch). `carried` counts
   * the walls of the scene's list that carried it at the last picture: read from the drawn list, never laid
   * on by this page.
   */
  async walls(base: string, pack: string): Promise<{ stood: boolean; wall: boolean }> {
    const names = sceneWalls();
    const sideOf = new Map<number, WallSide>((Object.keys(names.MAP_WALL_IDS) as WallSide[]).map((s) => [names.MAP_WALL_IDS[s], s]));
    const painter = wallPainter(WALLS_PART, { side: (item: WorldItem): WallSide | null => sideOf.get(item.id) ?? null });
    paint(pack, 'solid', names.MAP_WALL, ANY, (item, sink) => {
      seen.walls++;
      if (groundOf(item) !== null) seen.carried++;
      painter(item, sink);
    });
    const stood = await enter(pack, base);
    return { stood, wall: lookFor('solid', names.MAP_WALL, '') !== null };
  },
  /**
   * A STAND-IN OF THIS PAGE for a fill the scene does not hold yet (the floors' ask of Dec 4, 2026, for
   * kit/REQUESTS.md: the ground's item carries the legal ground as a wall's item does): from now the game's
   * painter of this level's ground is handed its item with the state's own `field.bounds` on it, and nothing
   * else of the item is changed. What it then lays is read back from the DRAWN picture alone. After `world`.
   * SINCE R106 (the scene's ground item carries its bounds: src/scenes/level/model.ts, on trial/t41) the scene
   * does this itself, so `deck(false)` is the stand-in the other way round: the item is handed on WITHOUT its
   * bounds, and the painter lays the field's floor, as the Bridge was laid before R106.
   */
  deck(on = true): { ground: boolean; bounds: Bounds } {
    const level = levelId(need().state.meta.level);
    const land = level.split('.')[0] ?? '';
    const game = lookFor('ground', land, '');
    if (game !== null) paint(packOf(level), 'ground', land, ANY, (item, sink) => game({ ...item, bounds: on ? need().state.field.bounds : undefined } as WorldItem, sink));
    return { ground: game !== null, bounds: { ...ground() } };
  },
  /**
   * The gates of the rules as the scene lists them at this picture (the scene's word of Dec 4, 2026, 10:13 AM MT:
   * each an item of its own, kind `solid`, look `gate`): one picture is drawn with a painter of this page named
   * for them that lays nothing and writes down what it was handed; then the register is as it was. Read only.
   */
  gatesListed(): { x: number; y: number; x2: number; y2: number; size: number; id: number }[] {
    const before = lookFor('solid', 'gate', '');
    const got: { x: number; y: number; x2: number; y2: number; size: number; id: number }[] = [];
    register('solid', 'gate', ANY, (item) => { got.push({ x: item.x, y: item.y, x2: item.x2, y2: item.y2, size: item.size, id: item.id }); });
    scene.draw(shown ?? need().state, 1);
    if (before !== null) register('solid', 'gate', ANY, before); else unregister('solid', 'gate', ANY);
    return got;
  },
  /** Stand for `seconds` of the rules' clock (no steer; an open reward answered as on the ride): what the knight's arms fell drops where it fell. */
  stand(seconds: number): { clockS: number; tick: number; gems: number; pickups: number; enemies: number } {
    const sim = need();
    const hz = settingNumber('sim_step_hz');
    const until = sim.state.clock.tick + seconds * hz;
    for (let steps = 0; steps < 2 * seconds * hz && sim.state.clock.tick < until && sim.state.run.end === null; steps++) {
      const report = sim.step(overlayInputs(sim.state) ?? [{ type: 'steer', x: 0, y: 0 }]);
      scene.tick(sim.state, report.events);
    }
    shown = null;
    return { clockS: sim.state.clock.tick / hz, tick: sim.state.clock.tick, gems: sim.state.field.gems.length, pickups: sim.state.field.pickups.length, enemies: sim.state.enemies.length };
  },
  /** What lies and stands on the ground at this tick, by the rules' own state: gems, gold, pickups and bodies. Read only. */
  thingsNow(): { rider: { x: number; y: number }; gems: { x: number; y: number; tier: number }[]; coins: { x: number; y: number }[]; pickups: { x: number; y: number; kind: string }[]; bodies: { x: number; y: number; body: string; radius: number }[] } {
    const st = need().state;
    return {
      rider: { x: st.rider.pos.x, y: st.rider.pos.y },
      gems: st.field.gems.map((g) => ({ x: g.pos.x, y: g.pos.y, tier: g.tier })),
      coins: st.field.coins.map((c) => ({ x: c.pos.x, y: c.pos.y })),
      pickups: st.field.pickups.map((q) => ({ x: q.pos.x, y: q.pos.y, kind: q.kind })),
      bodies: st.enemies.map((e) => ({ x: e.pos.x, y: e.pos.y, body: String(e.body), radius: e.radius })),
    };
  },
  /**
   * STAND-INS OF THIS PAGE, for a sheet that must show a gem and a pickup at named places on a ground: the scene
   * is shown a COPY of the state that holds these gems and pickups beside the run's own (the rules' state is
   * not touched, and nothing here is a rule: a stand-in gem holds no experience the rules would count). They
   * are drawn by the game's own painters. Where they stand in the picture is read back from the DRAWN picture
   * alone (the still with them against the still without). `false` takes them away again.
   */
  things(lay: { gems: { x: number; y: number; tier: number }[]; pickups: { x: number; y: number; kind: string }[] } | false): number {
    const st = need().state;
    if (lay === false) { shown = null; scene.tick(st, []); return 0; }
    const top = Math.max(0, ...st.field.gems.map((g) => g.id), ...st.field.pickups.map((q) => q.id), ...st.enemies.map((e) => e.id));
    const gems = lay.gems.map((g, i) => ({ id: top + 1 + i, pos: { x: g.x, y: g.y }, xp: 0, tier: g.tier }));
    const pickups = lay.pickups.map((q, i) => ({ id: top + 1 + gems.length + i, pos: { x: q.x, y: q.y }, kind: q.kind, amount: 0 }));
    shown = { ...st, field: { ...st.field, gems: [...st.field.gems, ...gems], pickups: [...st.field.pickups, ...pickups] } } as State;
    scene.tick(shown, []);
    return gems.length + pickups.length;
  },
  /**
   * STAND-IN BODIES OF THIS PAGE, for a sheet that must show a named body standing on a named ground (the
   * lead's order of Dec 5, 2026, 12:16 AM MT: "a Gargoyle Hound and a Boar Raider standing on the paving"): the
   * scene is shown a COPY of the state that holds these bodies beside the run's own. Each is a copy of a body the
   * rules hold at this tick (the first that is not gone) with its own id, the asked body's data id and the asked
   * place, standing still. The rules' state is not touched and nothing here is a rule: a stand-in fights nobody.
   * They are drawn by the game's own painter of bodies. Where they stand in the picture is read back from the
   * DRAWN picture alone (the still with them against the still without). `false` takes them away again.
   */
  bodies(lay: { x: number; y: number; body: string }[] | false): number {
    const st = need().state;
    if (lay === false) { shown = null; scene.tick(st, []); return 0; }
    const like = st.enemies.find((e) => !e.gone);
    if (like === undefined) throw new Error('no body of the rules stands at this tick to copy a stand-in from');
    const top = Math.max(0, ...st.field.gems.map((g) => g.id), ...st.field.pickups.map((q) => q.id), ...st.enemies.map((e) => e.id));
    const bodies = lay.map((b, i) => ({ ...like, id: top + 1 + i, body: b.body as typeof like.body, pos: { x: b.x, y: b.y }, prev: { x: b.x, y: b.y }, vel: { x: 0, y: 0 } }));
    shown = { ...st, enemies: [...st.enemies, ...bodies] } as State;
    scene.tick(shown, []);
    return bodies.length;
  },
  /**
   * `n` ticks of the rules more, the knight standing as in `stand` (no steer; an open reward answered as on the
   * ride): for stills of one place tick by tick (the lead's order of Dec 5, 2026, 12:51 AM MT: "a Boar Raider
   * WALKING ... tick by tick (six ticks)"). Gives the tick, the view and the rules' own bodies after them. The
   * rules alone move what moves.
   */
  ticks(n: number): { tick: number; view: { x: number; y: number; w: number; h: number }; rider: { x: number; y: number }; bodies: { id: number; x: number; y: number; body: string; radius: number }[] } {
    const sim = need();
    for (let i = 0; i < n && sim.state.run.end === null; i++) {
      const report = sim.step(overlayInputs(sim.state) ?? [{ type: 'steer', x: 0, y: 0 }]);
      scene.tick(sim.state, report.events);
    }
    shown = null;
    const st = sim.state;
    return { tick: st.clock.tick, view: { x: st.view.x, y: st.view.y, w: st.view.w, h: st.view.h }, rider: { x: st.rider.pos.x, y: st.rider.pos.y }, bodies: st.enemies.filter((e) => !e.gone).map((e) => ({ id: e.id, x: e.pos.x, y: e.pos.y, body: String(e.body), radius: e.radius })) };
  },
  /**
   * THE GROUND WITHOUT THE RULES' BODIES, for a sheet that must read a walking body back from the DRAWN picture
   * (the still with it against the still without): the scene is DRAWN a COPY of the state that holds no enemy.
   * The rules' state is not touched, and the scene is not shown the tick again: what the scene holds of this
   * tick (its camera, its shake, what it remembers of the ticks before) is the same in the two pictures, so they
   * differ in the bodies alone. `false` gives the run's own state back. Gives how many the rules hold.
   */
  bare(on: boolean): number {
    const st = need().state;
    shown = on ? ({ ...st, enemies: [] } as State) : null;
    return st.enemies.length;
  },
  /** The shake of the last picture drawn (the scene's own: src/scenes/level/view.ts, shake): its move in L, its roll, its most move in L. */
  shake(): { x: number; y: number; roll: number; amplitudeL: number } {
    return (scene as LevelView).shake();
  },
  /**
   * STAND-IN MARKS OF THIS PAGE, for a sheet that must show a mark lapping a wall: the scene is shown a COPY of
   * the state that holds these hazards beside the run's own (the rules' state is not touched; a stand-in hurts
   * nobody: no rule ever reads the copy). Each is a tell of the class `cls`, whole (no clip at the walls), drawn
   * by the marks' own painter. `clips` (the keeper's row O3094): beside each shape the walls' clip it carries
   * (types.ts, Hazard.clip) or null; a mark MADE by the page, never the game's. `false` takes them away. Gives the ids they were laid under.
   */
  marks(lay: { shapes: Hazard['shape'][]; cls: Hazard['class']; share: number; clips?: (Hazard['clip'] | null)[] } | false): number[] {
    const st = need().state;
    if (lay === false) { shown = null; scene.tick(st, []); return []; }
    const top = Math.max(0, ...st.hazards.map((h) => h.id), ...st.enemies.map((e) => e.id));
    const now = st.clock.tick;
    const hz = settingNumber('sim_step_hz');
    // A tell a second of the rules' clock long of which the share `share` has run (Hazard.tellAt, H6: the tick its tell began).
    const hazards: Hazard[] = lay.shapes.map((shape, i) => ({ id: top + 1 + i, ownerId: -1, owner: 'enemies', attack: 'a stand-in of the floors\' dev page', class: lay.cls, phase: 'tell', shape, tellAt: now - Math.round(hz * lay.share), liveAt: now + Math.round(hz * (1 - lay.share)), endAt: now + hz, once: true, own: {}, ...(lay.clips?.[i] ? { clip: lay.clips[i]! } : {}) }));
    shown = { ...st, hazards: [...st.hazards, ...hazards] } as State;
    scene.tick(shown, []);
    return hazards.map((h) => h.id);
  },
  /** The order of the wall among the marks for the next pictures (see `order`), and the stand-in marks listed but not painted. */
  wallOrder(mode: WallOrder, hidden: number[] = []): WallOrder {
    order.mode = mode;
    order.hidden = new Set(hidden);
    return order.mode;
  },
  /** The colour the worn earth under a group of paving is multiplied by on trial (see `trial`), or null: the game's own. */
  deckEarth(colour: number | null): number | null {
    trial.earth = colour;
    return trial.earth;
  },
  /** The patches of worn earth under paving the page darkened at the last picture. Read only. */
  earthNow(): number {
    return trial.darkened;
  },
  /** The marks counted at the last picture and the walls laid after the last of them. Read only. */
  orderNow(): { mode: WallOrder; marks: number; wallsLaidAfterTheMarks: number } {
    return { mode: order.mode, marks: order.marks, wallsLaidAfterTheMarks: order.laidAfter };
  },
  /**
   * The scene's own shake at this tick (it moves and rolls the whole picture about its centre). The scene gives
   * the shake of its last picture, so one picture is drawn at the whole tick first. Read only.
   */
  shakeNow(): { x: number; y: number; roll: number; amplitudeL: number } {
    scene.draw(shown ?? need().state, 1);
    return (scene as LevelView).shake();
  },
  /** The view the next picture is drawn in (the held one, else the run's own): its middle and its size in L. Read only. */
  viewNow(): { x: number; y: number; w: number; h: number } {
    const v = (shown ?? need().state).view;
    return { x: v.x, y: v.y, w: v.w, h: v.h };
  },
  /** One picture on the canvas; what the scene's view counted for it. */
  show(alpha: number): { parts: number; pictures: number; standIns: number; standInIds: string[]; walls: number; carried: number } {
    scene.setDiagnostic('none');
    // The picture is listed once to count its marks (see `order`), then drawn.
    order.counting = true; order.marks = 0; order.feet.length = 0;
    scene.draw(shown ?? need().state, alpha);
    order.counting = false; order.at = 0; order.walls.length = 0; order.laidAfter = 0; trial.darkened = 0;
    seen.walls = 0; seen.carried = 0;
    scene.draw(shown ?? need().state, alpha);
    stage.renderer.render(top);
    finish(stage);
    const ids = scene.standIns().map((s) => s.id);
    const counts = (scene as LevelView).counts();
    return { parts: counts.parts, pictures: counts.pictures, standIns: ids.length, standInIds: ids, walls: seen.walls, carried: seen.carried };
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha: number): string {
    wallsDev.show(alpha);
    return canvas.toDataURL('image/png');
  },
};
declare global { interface Window { wallsDev: typeof wallsDev } }
window.wallsDev = wallsDev;
