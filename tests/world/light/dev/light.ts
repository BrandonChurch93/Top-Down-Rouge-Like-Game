// The dev page of the light and the grade (work/SAMPLE-MAP.md 1.9, P6; the lead's fb38 of Dec 10, 2026, 4:40 PM
// MT: "FIRST A SHEET ... level 1 of Land 1 in the four windows, as today beside the light and the grade on").
// The scene of the build (createLevelScene of src/scenes/level/index.ts) on the one render path of the build
// (src/core/renderer.ts), shown a run of the real rules (createSim of src/sim/index.ts with the modules of the
// registry) started at the first level of the first land (the first land of the data, its level one by the
// contract's own count: no level's number is typed), the knight held still while the crowd comes to him, every
// overlay answered with its first choice (../../floors/dev/courtyard-ride.ts, holdUntil). The packs come in by
// the app's own door. ONE STATE is drawn three ways: as the game is today; with the light, the grade and the
// coded shadows (src/world/light/); and with the named fallback (kit/03-METHOD.md l.154: no light map).
//
// HOW THE LIGHT IS LAID HERE. On a scene that has the door `setLight` (kit/REQUESTS.md R2, the scene builder's
// head), the light is handed to it and the scene does the rest. ON A SCENE WITHOUT IT (main today) the page
// stands in for R2, in the form agreed with the scene's builder on Dec 10, 2026, and SAYS SO in what it returns:
//   - the slot: after the scene has laid its picture, the light's node is put into the scene's world box right
//     before the first part that is not the ground's, for the one render, and taken out again;
//   - the tint: the scene's own sink is wrapped for the one drawing, and every part of a thing of the field or
//     of a body is laid with its colour times `light.at` at that thing's foot; the ground, and the kinds drawn
//     after the light, are laid as they are;
//   - the added laying (R2's line `more`, agreed on Dec 10, 2026, 5:55 PM MT): each PICTURE of such a thing is
//     laid once more right over itself, ADDED, its own colour times `light.more` at the thing's foot; a picture
//     that is added already (a glow) and the flat shapes of a stand-in are not laid again, as the scene will not.
// Both reach into the scene's private fields BY NAME (world, sink, laying, item): a stand-in of a dev page, of
// no use once R2 is cut, and wrong the day those names move (it throws then, it does not draw a wrong picture).
// The page reads the machine's clock for ONE thing, to say how long a picture took (`cost`); nothing it draws
// hangs on it.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../../src/core/renderer';
import { ZOOM_NONE, buildModules, createSim, firstRideStart, viewOf } from '../../../../src/sim/index';
import type { ReplayFile, Sim } from '../../../../src/sim/index';
import { createLevelScene } from '../../../../src/scenes/level/index';
import { levelId } from '../../../../src/sim/contract/data';
import { levels, settingNumber } from '../../../../src/data/index';
import { ANY, install, lookFor, packOf, register } from '../../../../src/world/index';
import * as sceneKinds from '../../../../src/scenes/level/kinds';
import { MAP_WALL_FOOT } from '../../../../src/world/floors/walls';
import type { WorldDoor } from '../../../../src/world/index';
import type { WorldPainter } from '../../../../src/contracts/world';
import { landLook } from '../../../../src/core/look/index';
import type { LandLook } from '../../../../src/core/look/index';
import { createLevelLight } from '../../../../src/world/light/index';
import type { LightView } from '../../../../src/world/light/index';
import { holdUntil } from '../../floors/dev/courtyard-ride';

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
/** The walls' painters kept while no wall is painted (`noWalls`). */
let hidWalls: { game: WorldPainter | null; foot: WorldPainter | null; on: boolean } | null = null;
/** A stored ride in hand: its taps by the step they are given at, and the steps played. */
let ride: Map<number, ReplayFile['inputs']> | null = null;
let played = 0;
/** The look the light is made with: the look settings' own, or an offer the still's tool hands for one sheet. */
let offer: LandLook | null = null;
const light = createLevelLight((level) => offer ?? landLook(level));

type Mode = 'today' | 'light' | 'fallback';
const need = (): Sim => { if (!run) throw new Error('No run: call startRun first'); return run; };

/** The scene's private fields this stand-in reads, by name. */
interface Inner {
  world: { box: Container; parts: Container[]; used: number; ground?: { box: Container }; smoke?: { box: Container } };
  sink: Record<'add' | 'wash' | 'picture' | 'shapeOf' | 'part', (...a: unknown[]) => void>;
  laying: readonly { kind: string; x: number; y: number }[];
  item: number;
  setLight?: (l: unknown) => void;
}
const inner = scene as unknown as Inner;
const REAL = typeof inner.setLight === 'function';
/** The place of the colour among what each call of the sink is handed (src/contracts/world.ts, WorldSink). */
const COLOUR_AT = 6;
/** The place of `add` among what `picture` is handed (src/contracts/world.ts, WorldSink.picture). */
const ADD_AT = 10;
const CALLS = ['add', 'wash', 'picture', 'shapeOf', 'part'] as const;
/** The added laying on or off (off: the light as the first sheet showed it), for a sheet that lays both. */
let ADDED = true;
/** The light without its line `more`, made once (one object, so the scene is not handed a new light a picture). */
let plain: Record<string, unknown> | null = null;
const mul = (a: number, b: number): number => {
  if (b === 0xffffff) return a;
  const ch = (s: number): number => Math.round((((a >> s) & 255) * ((b >> s) & 255)) / 255);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
};

/**
 * The view of the picture last laid, read from the scene's world box: the world's point that lies at the
 * canvas's middle (the box's pivot, moved by how far the box's own place stands from the middle; a roll of the
 * box is not read: the shake's, small, and the table is laid a cell wider than the view).
 */
function viewNow(): LightView {
  const box = inner.world.box;
  const pxPerL = box.scale.x;
  const x = box.pivot.x + (width / 2 - box.position.x) / pxPerL, y = box.pivot.y + (height / 2 - box.position.y) / box.scale.y;
  return { x, y, w: width / pxPerL, h: height / pxPerL, pxPerL, widthPx: width, heightPx: height, shakeL: 0 };
}

/**
 * One picture on the canvas, the given way. What it laid. `known`: the view of this state and this alpha is the
 * scene's box's already (a picture of them was laid just before), so the stand-in need not lay one to learn it.
 */
function draw(mode: Mode, alpha: number, known = false): { mode: Mode; by: string; firstAfterGround: number; tinted: number; added: number } {
  const state = need().state;
  scene.setDiagnostic('none');
  if (mode === 'today') {
    if (REAL) inner.setLight!(null);
    scene.draw(state, alpha);
    stage.renderer.render(top);
    finish(stage);
    return { mode, by: 'the scene as it is', firstAfterGround: -1, tinted: 0, added: 0 };
  }
  light.setShown(true);
  light.setMap(mode === 'light');
  if (REAL) {
    // the added laying off: the scene is handed the light without its line `more` (absent in the contract: nothing added)
    inner.setLight!(ADDED ? light : (plain ??= { ...light, more: undefined }));
    scene.draw(state, alpha);
    stage.renderer.render(top);
    finish(stage);
    return { mode, by: 'the scene\'s own door setLight (R2)', firstAfterGround: -1, tinted: 0, added: 0 };
  }
  // THE STAND-IN OF R2. The view of this picture is the scene's own: laid once plain, so that its box says it.
  if (!known) scene.draw(state, alpha);
  light.begin(state, alpha, viewNow(), false);
  const sink = inner.sink;
  const own = Object.fromEntries(CALLS.map((c) => [c, sink[c]])) as Inner['sink'];
  let first = -1, tinted = 0, added = 0;
  for (const c of CALLS) {
    sink[c] = (...a: unknown[]): void => {
      const it = inner.laying[inner.item];
      let more = 0;
      const colour = a[COLOUR_AT] as number;
      if (it && it.kind !== 'ground') {
        if (first < 0) first = inner.world.used;
        const t = light.at(it.x, it.y, it.kind);
        if (t !== 0xffffff) { a[COLOUR_AT] = mul(colour, t); tinted += 1; }
        if (c === 'picture' && a[ADD_AT] !== true && ADDED) more = light.more(it.x, it.y, it.kind);
      }
      own[c]!(...a);
      if (more !== 0) {
        const again = [...a];
        while (again.length <= ADD_AT) again.push(undefined);
        again[COLOUR_AT] = mul(colour, more);
        again[ADD_AT] = true;
        own[c]!(...again);
        added += 1;
      }
    };
  }
  try { scene.draw(state, alpha); } finally { for (const c of CALLS) sink[c] = own[c]!; }
  const box = inner.world.box;
  const after = [inner.world.parts[first], inner.world.ground?.box, inner.world.smoke?.box].map((c) => (c ? box.children.indexOf(c) : -1)).filter((i) => i >= 0);
  if (first < 0 || after.length === 0) throw new Error('The stand-in of R2 found no part after the ground\'s: the scene\'s private fields moved, or the picture holds the ground alone');
  const at = Math.min(...after);
  box.addChildAt(light.node, at);
  try { stage.renderer.render(top); finish(stage); } finally { box.removeChild(light.node); }
  return { mode, by: 'the page\'s stand-in of R2 (the node put into the scene\'s world box after the ground; the sink wrapped)', firstAfterGround: at, tinted, added };
}

const lightDev = {
  width, height, real: REAL,
  /** Start a run of the real rules at a level of the first land (its first, where none is named). `view`: 'one', the whole window BY NAME; 'data', the setting's own start. */
  startRun(seed: number, view: string = 'one', levelOfLand: number = 1): { level: string; view: { w: number; h: number; zoom: number } } {
    const level = levelId({ land: levels[0]!.number, level: levelOfLand });
    const start = { ...firstRideStart(), level, view: viewOf(width / height) };
    run = createSim(view === 'one' ? { ...start, fieldZoomStart: ZOOM_NONE } : start, seed, 'computer', buildModules());
    scene.reset();
    const v = run.state.view;
    return { level, view: { w: v.w, h: v.h, zoom: v.zoom } };
  },
  /**
   * Start a stored ride (a file of replays/, handed whole by the still's tool) as it was stored: its own start,
   * seed and cap row. For a crowd: a run that holds still is over before twenty bodies stand in the view.
   */
  startRide(file: ReplayFile): { level: string; view: { w: number; h: number; zoom: number } } {
    run = createSim(file.start, file.seed, file.capRow, buildModules(), { buildCommit: file.buildCommit });
    ride = new Map();
    for (const input of file.inputs) {
      const list = ride.get(input.tick);
      if (list) list.push(input); else ride.set(input.tick, [input]);
    }
    played = 0;
    scene.reset();
    const v = run.state.view;
    return { level: levelId(run.state.meta.level), view: { w: v.w, h: v.h, zoom: v.zoom } };
  },
  /**
   * Play the stored ride on, to its step `to` (the taps of each step as the file gives them). `warm`: on the
   * way that many pictures WITH THE LIGHT are laid at steps spread over the way, and one more after each of the
   * last that many steps, as a game in play lays them one after the other with one light; a still after it
   * must be the still of a page that laid none (a picture is of its state, never of the pictures before it:
   * rule 20 of the light's tests was found by a second picture of one page).
   */
  rideTo(to: number, warm = 0): { tick: number; clockS: number; enemies: number; inView: number; feet: number[][]; marks: string[]; gems: number; shapes: string[]; overlay: string | null; end: string | null } {
    const sim = need();
    if (!ride) throw new Error('No stored ride: call startRide first');
    const every = warm > 0 ? Math.max(1, Math.floor((to - played) / warm)) : 0;
    for (; played < to && sim.state.run.end === null; played++) {
      scene.tick(sim.state, sim.step(ride.get(played) ?? []).events);
      if (warm > 0 && (to - played <= warm || (to - played) % every === 0)) draw('light', 0);
    }
    const s = sim.state, v = s.view;
    return {
      tick: s.clock.tick, clockS: s.clock.tick / settingNumber('sim_step_hz'), enemies: s.enemies.length,
      inView: s.enemies.filter((e) => Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2).length,
      // the foot and the radius of every body of the field, in L: a leaf counts the bodies its crop holds
      feet: s.enemies.map((e) => [e.pos.x, e.pos.y, e.radius]),
      // the printed footprint where the hazard carries one (types.ts, Hazard.mark: the shape the scene lays as
      // the mark), else the shape that hurts, a hole filled
      marks: s.hazards.filter((h) => h.phase !== 'spent').map((h) => `${h.owner} ${h.attack} ${h.phase} ${JSON.stringify(h.mark !== undefined && h.mark.kind !== 'none' ? h.mark.shape : h.shape.kind === 'holed' ? h.shape.of : h.shape)}`),
      gems: s.field.gems.length, shapes: s.shapes.map((q) => `${q.weapon} ${q.phase} ${q.shape.kind}`), overlay: s.run.overlay === null ? null : JSON.stringify(s.run.overlay), end: s.run.end === null ? null : JSON.stringify(s.run.end),
    };
  },
  /**
   * Play the stored ride on to its step `to` and say where danger marks stand: each run of steps in which the
   * rules hold a hazard that is told or live (`state.hazards`), with the most at once and whose they are. For
   * finding a state to read a mark's px under the light; it draws nothing. And the thickest crowd of the way:
   * the step after which the most bodies of the field stood in the view, and how many.
   */
  scan(to: number): { runs: { from: number; to: number; most: number; whose: string[] }[]; crowd: { step: number; inView: number; bodies: number } } {
    const sim = need();
    if (!ride) throw new Error('No stored ride: call startRide first');
    const runs: { from: number; to: number; most: number; whose: string[] }[] = [];
    let open: { from: number; to: number; most: number; whose: string[] } | null = null;
    const crowd = { step: played, inView: 0, bodies: 0 };
    for (; played < to && sim.state.run.end === null; played++) {
      scene.tick(sim.state, sim.step(ride.get(played) ?? []).events);
      const v = sim.state.view;
      const inView = sim.state.enemies.filter((e) => Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2).length;
      if (inView > crowd.inView) { crowd.step = played + 1; crowd.inView = inView; crowd.bodies = sim.state.enemies.length; }
      const marks = sim.state.hazards.filter((h) => h.phase !== 'spent');
      if (marks.length === 0) { open = null; continue; }
      if (!open) { open = { from: played + 1, to: played + 1, most: 0, whose: [] }; runs.push(open); }
      open.to = played + 1;
      open.most = Math.max(open.most, marks.length);
      for (const h of marks) { const w = `${h.owner} ${h.attack} ${h.shape.kind}`; if (!open.whose.includes(w)) open.whose.push(w); }
    }
    return { runs, crowd };
  },
  /**
   * Play the stored ride on to its step `to` and say which danger marks reach a wall of the map (the keeper's
   * row O3094, the scene builder's word of Dec 11, 2026, 4:45 AM MT: "a mark of the ground WITHOUT the walls'
   * clip whose grown circle reaches a wall of the map"). A reading of this page's own, for finding a step to
   * draw; it draws nothing and no test holds it. For every hazard that is told or live: its printed footprint
   * where it carries one, else the shape that hurts (a hole filled); its place and its farthest reach from
   * there, grown by the plan's outset of the paint (`mark_paint_outset_L`); the bound of the legal ground
   * (`state.field.bounds`) it passes, by how much at the most, and whether that bound's line crosses the view
   * beside the mark. One row a hazard and a side: the first and the last step it passed there.
   */
  wallMarks(to: number): { marks: number; rows: { id: number; owner: string; attack: string; kind: string; clip: string | null; side: string; from: number; to: number; pastL: number; inView: boolean; phaseAtDeepest: string; step: number; x: number; y: number; reach: number }[] } {
    const sim = need();
    if (!ride) throw new Error('No stored ride: call startRide first');
    const outset = settingNumber('mark_paint_outset_L');
    const rows = new Map<string, { id: number; owner: string; attack: string; kind: string; clip: string | null; side: string; from: number; to: number; pastL: number; inView: boolean; phaseAtDeepest: string; step: number; x: number; y: number; reach: number }>();
    const seen = new Set<number>();
    for (; played < to && sim.state.run.end === null; played++) {
      scene.tick(sim.state, sim.step(ride.get(played) ?? []).events);
      const s = sim.state, b = s.field.bounds, v = s.view;
      for (const h of s.hazards) {
        if (h.phase === 'spent') continue;
        seen.add(h.id);
        if (!b) continue;
        const q = h.mark !== undefined && h.mark.kind !== 'none' ? h.mark.shape : h.shape.kind === 'holed' ? h.shape.of : h.shape;
        let x = 0, y = 0, far = 0;
        if (q.kind === 'circle') { x = q.x; y = q.y; far = q.r; }
        else if (q.kind === 'ring' || q.kind === 'sector') { x = q.x; y = q.y; far = q.rOuter; }
        else if (q.kind === 'capsule') { x = (q.x0 + q.x1) / 2; y = (q.y0 + q.y1) / 2; far = Math.hypot(q.x1 - q.x0, q.y1 - q.y0) / 2 + q.r; }
        else { x = q.x; y = q.y; far = Math.hypot(Math.hypot(q.hx, q.hy), q.w); }
        const reach = far + outset;
        const sides: [string, number | null, number][] = [['x0', b.x0, x - (b.x0 ?? 0)], ['x1', b.x1, (b.x1 ?? 0) - x], ['y0', b.y0, y - (b.y0 ?? 0)], ['y1', b.y1, (b.y1 ?? 0) - y]];
        for (const [side, at, gap] of sides) {
          if (at === null || gap > reach) continue;
          const along = side[0] === 'x' ? Math.abs(at - v.x) < v.w / 2 && Math.abs(y - v.y) < v.h / 2 : Math.abs(at - v.y) < v.h / 2 && Math.abs(x - v.x) < v.w / 2;
          const key = `${h.id} ${side}`;
          let row = rows.get(key);
          if (!row) { row = { id: h.id, owner: h.owner, attack: h.attack, kind: q.kind, clip: h.clip ?? null, side, from: played + 1, to: played + 1, pastL: -1, inView: false, phaseAtDeepest: h.phase, step: played + 1, x, y, reach }; rows.set(key, row); }
          row.to = played + 1;
          if (along && (!row.inView || reach - gap > row.pastL)) { row.inView = true; row.pastL = reach - gap; row.phaseAtDeepest = h.phase; row.step = played + 1; row.x = x; row.y = y; row.reach = reach; }
          else if (!row.inView && reach - gap > row.pastL) { row.pastL = reach - gap; row.phaseAtDeepest = h.phase; row.step = played + 1; row.x = x; row.y = y; row.reach = reach; }
        }
      }
    }
    return { marks: seen.size, rows: [...rows.values()] };
  },
  /** The added laying on or off (R2's `more`); what it is now. On the scene's own door, off hands it the light without that line. */
  added(on: boolean): boolean { ADDED = on; return ADDED; },
  /** The app's way in, whole: `install(base)` once, then the door's `enter` of the run's own level. */
  async world(base: string): Promise<{ level: string; pack: string; ready: boolean; stood: boolean; faults: string[] }> {
    const level = levelId(need().state.meta.level);
    door = install(base);
    const ready = await door.ready;
    const stood = await door.enter(level);
    return { level, pack: packOf(level), ready, stood, faults: [...door.faults()] };
  },
  /**
   * NO WALL OF THE MAP IS PAINTED from here on (the keeper's row O3094: where a mark's paint lies with no
   * wall's picture over it). After `world`: the walls' painters the door named are kept and a painter that
   * lays nothing is named over every form of the wall (a named painter stands in the stand-in's place too, so
   * a land on stand-ins loses its wall as well). `on` false hands the walls back to the painters kept; a land
   * that had none stays without its wall until the page is loaded again. Says whether a painter was kept.
   */
  noWalls(on: boolean): { kept: boolean; foot: boolean } {
    const wall = (sceneKinds as unknown as { MAP_WALL?: string }).MAP_WALL;
    if (typeof wall !== 'string') throw new Error('src/scenes/level/kinds.ts has no MAP_WALL on this tree');
    if (!hidWalls) {
      hidWalls = { game: lookFor('solid', wall, ''), foot: lookFor('solid', wall, MAP_WALL_FOOT), on: false };
      const kept = hidWalls;
      register('solid', wall, ANY, (item, sink) => {
        if (kept.on) return;
        const painter = item.form === MAP_WALL_FOOT ? kept.foot : kept.game;
        if (painter) painter(item, sink);
      });
    }
    hidWalls.on = on;
    return { kept: hidWalls.game !== null, foot: hidWalls.foot !== null };
  },
  /** Hold still until the rules' clock reads `seconds`, then on, a step at a time, until a shape of a weapon is live (at most a second more). */
  hold(seconds: number): { tick: number; clockS: number; enemies: number; gems: number; shapes: string[]; overlay: string | null; end: string | null } {
    const sim = need();
    holdUntil(sim, seconds, (state, events) => scene.tick(state, events));
    const hz = settingNumber('sim_step_hz');
    for (let k = 0; k < hz && sim.state.run.end === null && !(sim.state.run.overlay === null && sim.state.shapes.some((s) => s.phase === 'live')); k++) {
      scene.tick(sim.state, sim.step([]).events);
    }
    const s = sim.state;
    return { tick: s.clock.tick, clockS: s.clock.tick / hz, enemies: s.enemies.length, gems: s.field.gems.length, shapes: s.shapes.map((q) => `${q.weapon} ${q.phase} ${q.shape.kind}`), overlay: s.run.overlay === null ? null : s.run.overlay.kind, end: s.run.end === null ? null : JSON.stringify(s.run.end) };
  },
  /** An offer of a look for the sheet in hand (null: the look settings' own). */
  offer(look: LandLook | null): void { offer = look; },
  /**
   * The player's words (game-plan/GAME-PLAN-settings.md l.34, l.36, l.41), handed to the scene where it has the
   * door for one, as the app hands them, and to the light, as the scene's door hands them on (R2's `setWords`).
   * null, or a word left out, is the setting's own start. Says which of them the scene took.
   */
  words(w: { brightnessPct?: number | null; flashing?: string | null; quality?: string | null } | null): { sceneTook: string[] } {
    const brightnessPct = w?.brightnessPct ?? null, flashing = w?.flashing ?? null, quality = w?.quality ?? null;
    const sceneTook: string[] = [];
    if (scene.setBrightness) { scene.setBrightness(brightnessPct); sceneTook.push('vfx_brightness_pct'); }
    if (scene.setFlashing) { scene.setFlashing(flashing); sceneTook.push('flashing'); }
    light.setWords({ brightnessPct, flashing, quality });
    return { sceneTook };
  },
  look(): LandLook | null { return offer ?? landLook(levelId(need().state.meta.level)); },
  /** One picture, the given way, as a PNG; and what was laid. */
  png(mode: Mode, alpha: number): { url: string; laid: ReturnType<typeof draw>; facts: ReturnType<typeof light.facts>; view: LightView } {
    const laid = draw(mode, alpha);
    return { url: canvas.toDataURL('image/png'), laid, facts: light.facts(), view: viewNow() };
  },
  /**
   * One picture of a film, the given way, as a JPEG (a film is many pictures: a PNG each would fill the disk);
   * `quality` is the browser's own word for a JPEG, of no rule of the game. For tests/world/light/dev/light-film.mjs.
   */
  jpg(mode: Mode, alpha: number, quality: number): { url: string; lights: number; tick: number } {
    draw(mode, alpha);
    return { url: canvas.toDataURL('image/jpeg', quality), lights: light.facts().lights, tick: need().state.clock.tick };
  },
  /**
   * The cost of a picture the given way, in milliseconds: `n` pictures of the one state, each laid ONCE, rendered
   * and waited for (finish); the times in the order they were made, and of each the part that is the light's own
   * table (`begin`). One picture is laid before the first is timed, so that the view is known and the stand-in
   * lays no second one. The one reading of the machine's clock.
   */
  cost(mode: Mode, alpha: number, n: number): { whole: number[]; begin: number[] } {
    const whole: number[] = [], begin: number[] = [];
    draw(mode, alpha);
    const state = need().state;
    for (let i = 0; i < n; i++) {
      const t0 = performance.now();
      draw(mode, alpha, true);
      whole.push(performance.now() - t0);
      if (mode === 'today') { begin.push(0); continue; }
      const b0 = performance.now();
      light.begin(state, alpha, viewNow(), false);
      begin.push(performance.now() - b0);
    }
    return { whole, begin };
  },
};

declare global { interface Window { lightDev: typeof lightDev } }
window.lightDev = lightDev;
