// NO WAIT INSIDE A RIDE: the program a shape in one colour is drawn by is made at the land's first picture,
// before the ride's first step (R134, the lead's order of Dec 5, 2026, 12:51 AM MT: "that program is made
// before the ride's first step (at the land's load ...), red first"; its mail of 12:59 AM MT: "your red-first
// test must fail on main f66c178e for BOTH ways in (a hit's flash; an elite's rim)").
// THE FAULT (MEASURED by the third helper on the built page, main f66c178e): flat-picture.ts made its batch
// program at the first flat picture drawn, which is the first hit's flash, and one picture of the ride stood
// 617 to 717 ms for it.
// What a program is on the card is measured on the built page (src/scenes/level/dev/programs.mjs: every
// program the card links, counted before the ride's first step and after it). What is held HERE, with no
// card: the engine's own batcher fed by the scene's pipe, picture after picture as the engine feeds it, and
// the program it draws by (Batcher.shader: the engine makes a program on the card when a batcher first
// draws by it). The batcher draws by the program with the word's line from the land's first picture on, and
// by no other after it, in both ways a shape comes into a ride:
//  - a hit's flash: a stored ride of replays/ ridden by the real rules, the game's own painters standing on
//    the committed packs, to the first picture that holds a shape;
//  - an elite's rim: a state made by hand, an elite that no one struck standing whole in view.
// The packs' JSON is read from public/assets; a frame's texture is made with the frame's own box and anchor
// as the loader makes it (src/world/sheets/load.ts), over a sheet with no pixels: nothing here reads a pixel.
// No number of the game is typed: the ride, the windows, the bodies and the level are the data's.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container, Shader, Texture } from 'pixi.js';
import { ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, ReplayFile, State } from '../../../src/sim/contract/index';
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { ELITE_FORMS, GROUND_SHAPE_LOOKS, bodyLook, isMutationLine } from '../../../src/scenes/level/kinds';
import type { PictureSink } from '../../../src/scenes/level/table';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { lookFor, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, capShownOf, smokeShownOf, windowPx } from './run';

vi.mock('../../../src/world/sheets/load', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/world/sheets/load')>();
  return {
    ...real,
    canLoad: () => true,
    loadPack: async (pack: string) => {
      const json = JSON.parse(readFileSync(`public/assets/${pack}/pack.json`, 'utf8')) as { sheets: { width: number; height: number }[]; frames: Record<string, { sheet: number; x: number; y: number; w: number; h: number; ax: number; ay: number }> };
      const { Rectangle, Texture: Made, TextureSource } = await import('pixi.js');
      const sheets = json.sheets.map((s) => new TextureSource({ width: s.width, height: s.height }));
      const textures = new Map<string, Texture>();
      for (const [name, f] of Object.entries(json.frames)) {
        textures.set(name, new Made({ source: sheets[f.sheet]!, frame: new Rectangle(f.x, f.y, f.w, f.h), defaultAnchor: { x: f.ax, y: f.ay }, label: name }));
      }
      return { json, textures, release() { /* kept for the whole file */ } };
    },
  };
});

type ViewModule = typeof import('../../../src/scenes/level/view');
type FlatModule = typeof import('../../../src/scenes/level/flat-picture');
type Pixi = typeof import('pixi.js');
type View = InstanceType<ViewModule['LevelView']>;
type Picture = InstanceType<FlatModule['FlatPicture']>;
let viewModule: ViewModule;
let flat: FlatModule;
let pixi: Pixi;
let stood: { shared: boolean; land: boolean; faults: readonly string[] };

/** The stored ride: a ride of the game's first level with every weapon, the one the fault was measured on. */
const RIDE = 'replays/la1-1-all-seed-0.json';
const file = JSON.parse(readFileSync(RIDE, 'utf8')) as ReplayFile;
/** The machine's time for a test that rides the real loop, and for one that reads a pack (the lead's rule of Dec 4, 2026). No number of the game. */
const RIDE_MS = 240_000;
const PACK_MS = 60_000;
/** The most pictures one batch of the test's batcher may hold: the engine's own word, any number over one. No number of the game. */
const MAX_TEXTURES = 8;
/** The test's own rim: this many shapes round the key, this many of the body's radius out, the key this many of it wide, in this colour. No number of the game. */
const ROUND = 8;
const REACH = 0.25;
const WIDE = 4;
const TINT = 0xe6c36a;
const WHITE = 0xffffff;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
  flat = await import('../../../src/scenes/level/flat-picture');
  const world = await import('../../../src/world/index');
  const door = world.install('/assets/');
  const shared = await door.ready;
  const land = await door.enter(file.start.level);
  stood = { shared, land, faults: door.faults() };
}, PACK_MS);

/** A card as far as the scene's pipe reads one: the engine's own batch pipe with no graphics card behind it. */
interface Card { pipe: InstanceType<FlatModule['FlatPicturePipe']>; batch: InstanceType<Pixi['BatcherPipe']>; set: InstanceType<Pixi['InstructionSet']> }
function card(): Card {
  const renderer = { uid: 1, limits: { maxBatchableTextures: MAX_TEXTURES }, renderPipes: {} as Record<string, unknown>, _roundPixels: 0 };
  const batch = new pixi.BatcherPipe(renderer as never, {} as never);
  renderer.renderPipes.batch = batch;
  return { pipe: new flat.FlatPicturePipe(renderer as never), batch, set: new pixi.InstructionSet() };
}

/** The pictures of a tree that are shown, in the order drawn. */
function pictures(box: Container, into: Picture[] = []): Picture[] {
  if (!box.visible) return into;
  if (box instanceof flat.FlatPicture) into.push(box);
  for (const child of box.children as Container[]) pictures(child, into);
  return into;
}

/**
 * One picture of the scene on the card: every picture shown is handed to the engine's batcher by the scene's
 * pipe, as the engine hands them at a build. Answers the program the batcher draws this picture by; null
 * where the picture holds no picture at all.
 */
function drawnBy(c: Card, scene: View): Shader | null {
  const shown = pictures(scene.root);
  c.batch.buildStart(c.set);
  for (const p of shown) c.pipe.addRenderable(p, c.set);
  c.batch.buildEnd(c.set);
  if (shown.length === 0) return null;
  return (flat.elementOf(shown[0]!)._batcher as unknown as { shader: Shader }).shader;
}

/** True where the program holds the word's line: a shape in one colour can be drawn by it. */
const hasTheWord = (shader: Shader | null): boolean => shader !== null && (shader.glProgram.fragment ?? '').includes(flat.FLAT_LINE);
/** The shapes in one colour among the game's own pictures (the scene's first child holds the field). */
const shapesOf = (scene: View): Picture[] => pictures(scene.root.children[0] as Container).filter((p) => p.flat);
const isElite = (e: { form: string }): boolean => (ELITE_FORMS as readonly string[]).includes(e.form);

/** The window of the stored ride, by its shape. */
function windowOf(view: { w: number; h: number }): { width: number; height: number } {
  const SAME = 1e-6;
  const found = PHASE_1_WINDOWS.find((w) => Math.abs(aspectOf(w) - view.w / view.h) < SAME);
  if (!found) throw new Error(`${RIDE} was recorded in no window of the plan`);
  return windowPx(found);
}

describe('no wait inside a ride: the program of a shape in one colour, and the ground cap\'s (R134)', () => {
  it('the packs stand: the game\'s own painters answer', () => {
    expect(stood).toEqual({ shared: true, land: true, faults: [] });
  }, PACK_MS);

  it('the land\'s first picture, drawn with no step, is drawn by the program with the word\'s line, and what carries the word there lies on no pixel of the canvas', () => {
    const sim = createSim(file.start, file.seed, file.capRow, buildModules());
    const px = windowOf(file.start.view);
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    scene.draw(sim.state, 0);
    const c = card();
    expect(hasTheWord(drawnBy(c, scene))).toBe(true);
    // No shape of the game stands in a land's first picture: nobody was struck and no elite is in view.
    expect(shapesOf(scene).length).toBe(0);
    for (const p of pictures(scene.root).filter((q) => q.flat)) {
      const b = p.getBounds();
      expect(b.maxX <= 0 || b.maxY <= 0 || b.minX >= px.width || b.minY >= px.height, `a picture with the word at ${b.minX}, ${b.minY} to ${b.maxX}, ${b.maxY} on a canvas of ${px.width} by ${px.height}`).toBe(true);
    }
  }, PACK_MS);

  it('a hit\'s flash: on the stored ride the first shape is a struck body\'s, and the batcher draws by one program from the land\'s first picture to it', () => {
    const sim = createSim(file.start, file.seed, file.capRow, buildModules());
    const px = windowOf(file.start.view);
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    const byTick = new Map<number, InputBody[]>();
    for (const input of file.inputs) {
      const list = byTick.get(input.tick);
      if (list) list.push(input as unknown as InputBody);
      else byTick.set(input.tick, [input as unknown as InputBody]);
    }
    const c = card();
    scene.draw(sim.state, 0);
    const first = drawnBy(c, scene);
    let changes = 0;
    let found: { events: string[]; elites: number; shapes: number } | null = null;
    for (let step = 0; step < file.steps && found === null; step++) {
      const report = sim.step(byTick.get(sim.state.run.gateTick) ?? []);
      scene.tick(sim.state, report.events);
      scene.draw(sim.state, 1);
      if (drawnBy(c, scene) !== first) changes++;
      const shapes = shapesOf(scene).length;
      if (shapes > 0) found = { events: report.events.map((e) => e.type), elites: sim.state.enemies.filter(isElite).length, shapes };
    }
    // The test stands on the flash: a body was struck at that step and no elite was there to wear a rim.
    expect(found).not.toBeNull();
    expect(found!.events).toContain('enemyHit');
    expect(found!.elites).toBe(0);
    // No program after the ride's first step: the batcher drew every picture by the one of the land's first.
    expect(changes).toBe(0);
    expect(hasTheWord(first)).toBe(true);
  }, RIDE_MS);

  it('an elite\'s rim: an elite nobody struck comes into view, its rim is laid as shapes round its key, and the batcher draws by the program of the land\'s first picture', () => {
    const window = PHASE_1_WINDOWS[0]!;
    const state: State = demoScene(aspectOf(window)).state;
    state.enemies = [];
    state.hazards = [];
    const px = windowPx(window);
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    const c = card();
    // The land's first picture: no body in it.
    scene.draw(state, 0);
    const first = drawnBy(c, scene);
    expect(shapesOf(scene).length).toBe(0);
    // THE RIM, as the bodies' painter lays it where the draw can make it (src/world/bodies/regular.ts, the
    // elite rim: the key's shape laid round the body by `sink.shapeOf`, under the key, at every picture the
    // elite stands whole). MEASURED on this tree by this test's writer: the first land's two elites lay their
    // rim as STORED frames (their head is a layer of its own: 24 pictures of each of the two layers, no
    // shape), so the game's own painter would not hold this test to the rim. The rim is laid here by the
    // sink's own word, by a painter of the test's in the elite's place: a frame the land holds as the key, its
    // shape ROUND times round it.
    const spec = PHASE_1_BODIES.find(isElite)!;
    const look = bodyLook(spec.body).id;
    const theirs = lookFor('enemy', look, spec.form);
    const frame = pictures(scene.root.children[0] as Container)[0]!.texture.label!;
    let laid = 0;
    const rim: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
      const word = (sink as WorldSink & { shapeOf?: PictureSink['shapeOf'] }).shapeOf;
      if (word) {
        for (let i = 0; i < ROUND; i++) {
          const turn = (i / ROUND) * 2 * Math.PI;
          word(frame, item.x + Math.cos(turn) * item.size * REACH, item.y + Math.sin(turn) * item.size * REACH, item.size * WIDE, item.size * WIDE, 0, TINT, 1);
          laid++;
        }
      }
      sink.picture(frame, item.x, item.y, item.size * WIDE, item.size * WIDE, 0, WHITE, 1);
    };
    register('enemy', look, spec.form, rim);
    try {
      // The ride: the elite stands whole in view, and no event of a hit is told.
      const v = state.view;
      placeBody(state, spec, v.x + v.w / 4, v.y + v.h / 4);
      state.clock.tick++;
      scene.tick(state, []);
      scene.draw(state, 1);
      const then = drawnBy(c, scene);
      // The test stands on the rim: its shapes were laid, all of them, with nobody struck.
      expect(laid).toBe(ROUND);
      expect(shapesOf(scene).length).toBe(ROUND);
      // (The two are held against each other as a yes or no: a program is no thing for a report to print.)
      expect(then === first).toBe(true);
      expect(hasTheWord(first)).toBe(true);
    } finally {
      if (theirs) register('enemy', look, spec.form, theirs);
      else unregister('enemy', look, spec.form);
    }
  }, PACK_MS);
  // THE RIDE OF THIS TEST IS BEGUN ANEW AND NOT PLAYED FROM THE STORED ONE'S INPUTS (the lead's ruling of Dec
  // 5, 2026, 11:55 PM MT: "the ground look by a made state"). Until then it played replays/la1-1-all-seed-0.json
  // to its first ground look, and stood on that ride's fortune: on the tree of the T50 trial (the forward
  // weapons strike the way he rides, the closer view) the stored inputs play another ride, which shows no
  // ground look in its steps (MEASURED on Dec 5 and 6, 2026: `expected null not to be null`; after its 39,365
  // steps a hand of cards is up and its clock stands at tick 23,705). Now: the stored ride's start, seed and cap row, with the first
  // weapon of the ground looks (kinds.ts, GROUND_SHAPE_LOOKS: one that is no mutation line) carried from the
  // start, stepped by the real rules with no input. Its ground look is the rules' own, and no fortune's.
  it('the ground cap: before a ride\'s first step one pixel of the canvas stands under a filter of the engine\'s cap class that lays nothing (the cap of the picture before a cut); from the first step on it is not shown, and the ride\'s first ground look stands under no filter at all: it is shown by one picture of the scene\'s own kind, drawn by the batch', () => {
    const carried = GROUND_SHAPE_LOOKS.find((look) => !isMutationLine(look));
    expect(carried, 'a ground look that is a weapon\'s').toBeDefined();
    const start = { ...file.start, loadout: { ...file.start.loadout, starter: carried! } };
    const sim = createSim(start, file.seed, file.capRow, buildModules());
    const px = windowOf(file.start.view);
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    scene.reset();
    scene.draw(sim.state, 0);
    type Cap = InstanceType<Pixi['AlphaFilter']>;
    /** Every box of a tree that is shown under a filter, in the order drawn. */
    const filtered = (box: Container, into: Container[] = []): Container[] => {
      if (!box.visible) return into;
      if (((box.filters as unknown as unknown[] | null) ?? []).length > 0) into.push(box);
      for (const child of box.children as Container[]) filtered(child, into);
      return into;
    };
    const before = filtered(scene.root);
    expect(before.map((b) => b.label)).toEqual([viewModule.WARM_CAP]);
    const warm = (before[0]!.filters as unknown as Cap[])[0]!;
    expect(warm).toBeInstanceOf(pixi.AlphaFilter);
    // It lays nothing, and it is run: a filter whose box lies outside the canvas, or holds nothing, is not.
    expect(warm.alpha).toBe(0);
    const b = before[0]!.getBounds();
    expect(b.width > 0 && b.height > 0 && b.minX >= 0 && b.minY >= 0 && b.maxX <= px.width && b.maxY <= px.height, `the box under the filter at ${b.minX}, ${b.minY} to ${b.maxX}, ${b.maxY} on a canvas of ${px.width} by ${px.height}`).toBe(true);
    // The ride, to its first ground look: no box stands under a filter, then or before (ground-cap.ts: the
    // tick's own picture is drawn into the scene's own texture and shown by a picture, with no filter and
    // so no program of its own to be made inside the ride). No input: the knight stands. The loop's bound is
    // the stored ride's count of steps, a number of that file and none of the game.
    // SINCE ADDENDUM 049 (the Censer's smoke outside a mark has a cap of its own; view.ts, SMOKE_LAYER): where
    // the look carried is the Censer's and its listed painter stands, as here with the packs entered, the
    // ride's first ground look lies in the smoke's own layer and is shown by the smoke's picture. The same is
    // asked of that picture and of its texture as of the ground looks'.
    const still: InputBody[] = [];
    let cap: Container | null = null;
    let smoked = false;
    let steps = 0;
    for (let step = 0; step < file.steps && cap === null; step++) {
      const report = sim.step(still);
      scene.tick(sim.state, report.events);
      scene.draw(sim.state, 1);
      steps++;
      expect(filtered(scene.root).map((n) => n.label), `step ${steps}`).toEqual([]);
      const box = scene.root.children[0] as Container;
      const layer = (box.children as Container[]).find((c) => c.label === viewModule.GROUND_LAYER && c.visible);
      const smoke = (box.children as Container[]).find((c) => c.label === viewModule.SMOKE_LAYER && c.visible);
      if (smoke) { cap = smokeShownOf(box, smoke); smoked = true; }
      else if (layer) cap = capShownOf(box, layer);
    }
    // The test stands on a ground look: the ride showed one, after its first step.
    expect(cap, `the ride that carries "${carried}" from its start showed no ground look in ${steps} steps`).not.toBeNull();
    expect(steps).toBeGreaterThan(0);
    // The picture that shows it is one of the scene's own kind: handed to the batch by the scene's pipe, whose
    // program stands from the scene's first picture (the test above), and it is no shape in one colour.
    expect(cap!.visible).toBe(true);
    expect(cap).toBeInstanceOf(flat.FlatPicture);
    expect((cap as Picture).renderPipeId).toBe(flat.FLAT_PIPE);
    expect((cap as Picture).flat).toBe(false);
    expect((smoked ? scene.smokeTexture() : scene.groundTexture()).now).not.toBeNull();
    // And on: for the time of the data's `arrival_grace_s` after its first ground look the ride holds no box
    // under a filter (the stored ride rode some hundreds of steps to its look; this one's stands at once).
    for (let step = 0; step < ticksOf(settingNumber('arrival_grace_s')); step++) {
      const report = sim.step(still);
      scene.tick(sim.state, report.events);
      scene.draw(sim.state, 1);
      steps++;
      expect(filtered(scene.root).map((n) => n.label), `step ${steps}`).toEqual([]);
    }
    // A new ride: it stands again before the first step.
    scene.reset();
    scene.draw(sim.state, 0);
    expect(filtered(scene.root).map((n) => n.label)).toContain(viewModule.WARM_CAP);
  }, RIDE_MS);
});

// AFTER A LOST DRAWING CONTEXT (row O1452, the second of its three: "after a lost context inside a ride the cap's
// program is made again at the next ground look"; view.ts said it of itself, NOT CURED). The card forgets every
// program with its context. The batch's and the word's are made again by the first picture drawn, for they
// stand in every picture; the cap's stood before a ride's first step alone, so it was made again inside the
// ride, at the next picture before a cut that held a ground look. HELD HERE, with no card: the engine tells
// its systems of a context made or made again by its own runner (`contextChange`); from that telling the
// cap's one pixel stands in every picture until the next step, as before a ride's first step. The game holds
// its steps after a lost context until a press (src/app/game.ts, loop), so those pictures lie before the ride
// goes on. No number of the game is typed: the ride and the window are the stored ride's.
describe('no wait inside a ride: the ground cap\'s program after a lost drawing context (row O1452)', () => {
  /** The steps ridden before the context is lost, and after it comes back: the test's own, any number over one. No number of the game. */
  const STEPS = 3;
  /** Every box of a tree that is shown under a filter, in the order drawn. */
  const underFilter = (box: Container, into: Container[] = []): Container[] => {
    if (!box.visible) return into;
    if (((box.filters as unknown as unknown[] | null) ?? []).length > 0) into.push(box);
    for (const child of box.children as Container[]) underFilter(child, into);
    return into;
  };
  /** A card with the engine's own runner of a context made or made again, and the scene's pipe made on it as the engine makes it. */
  const cardWithRunner = (): { back: () => void } => {
    const runner = new pixi.SystemRunner('contextChange');
    const renderer = { uid: 1, limits: { maxBatchableTextures: MAX_TEXTURES }, renderPipes: {} as Record<string, unknown>, runners: { contextChange: runner }, _roundPixels: 0 };
    renderer.renderPipes.batch = new pixi.BatcherPipe(renderer as never, {} as never);
    renderer.renderPipes[flat.FLAT_PIPE] = new flat.FlatPicturePipe(renderer as never);
    return { back: () => { runner.emit(); } };
  };

  it('the context comes back inside a ride: the cap\'s one pixel stands again in every picture until the next step, and in none after it', () => {
    const sim = createSim(file.start, file.seed, file.capRow, buildModules());
    const px = windowOf(file.start.view);
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    scene.reset();
    const c = cardWithRunner();
    // The engine tells of its first context as it starts: before the land's first picture.
    c.back();
    scene.draw(sim.state, 0);
    expect(underFilter(scene.root).map((b) => b.label)).toEqual([viewModule.WARM_CAP]);
    const still: InputBody[] = [];
    const step = (): void => {
      const report = sim.step(still);
      scene.tick(sim.state, report.events);
      scene.draw(sim.state, 1);
    };
    for (let i = 0; i < STEPS; i++) {
      step();
      expect(underFilter(scene.root).map((b) => b.label), `step ${i + 1}`).toEqual([]);
    }
    // CONTROL: a picture with no step before it and no context lost (a display faster than the step) holds none.
    scene.draw(sim.state, 1);
    expect(underFilter(scene.root).map((b) => b.label), 'a picture with no step, no context lost').toEqual([]);
    // The context is lost and comes back. The game holds its steps: pictures are drawn, none stepped.
    c.back();
    for (let picture = 0; picture < STEPS; picture++) {
      scene.draw(sim.state, 1);
      const shown = underFilter(scene.root);
      expect(shown.map((b) => b.label), `picture ${picture + 1} after the context came back`).toEqual([viewModule.WARM_CAP]);
      // As before a ride's first step: it lays nothing, and it lies on the canvas, so the filter is run.
      const cap = (shown[0]!.filters as unknown as InstanceType<Pixi['AlphaFilter']>[])[0]!;
      expect(cap).toBeInstanceOf(pixi.AlphaFilter);
      expect(cap.alpha).toBe(0);
      const b = shown[0]!.getBounds();
      expect(b.width > 0 && b.height > 0 && b.minX >= 0 && b.minY >= 0 && b.maxX <= px.width && b.maxY <= px.height).toBe(true);
    }
    // The ride goes on: from its next step no box stands under a filter.
    for (let i = 0; i < STEPS; i++) {
      step();
      expect(underFilter(scene.root).map((b) => b.label), `step ${i + 1} after the context came back`).toEqual([]);
    }
  }, RIDE_MS);

  it('a drive that steps on (the driven drive is not told of a lost context): the picture of the step after the context came back holds the pixel, the next none', () => {
    const sim = createSim(file.start, file.seed, file.capRow, buildModules());
    const px = windowOf(file.start.view);
    const scene = new viewModule.LevelView();
    scene.resize(px.width, px.height);
    scene.reset();
    const c = cardWithRunner();
    c.back();
    scene.draw(sim.state, 0);
    const still: InputBody[] = [];
    const step = (): string[] => {
      const report = sim.step(still);
      scene.tick(sim.state, report.events);
      scene.draw(sim.state, 1);
      return underFilter(scene.root).map((b) => b.label);
    };
    for (let i = 0; i < STEPS; i++) expect(step(), `step ${i + 1}`).toEqual([]);
    c.back();
    expect(step(), 'the step after the context came back').toEqual([viewModule.WARM_CAP]);
    expect(step(), 'the step after that').toEqual([]);
  }, RIDE_MS);
});
