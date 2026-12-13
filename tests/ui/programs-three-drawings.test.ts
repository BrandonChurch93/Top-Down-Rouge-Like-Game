// ROW O2141 OF work/OWED.md: THE THREE NEW DRAWINGS OF T60 MAKE NO PROGRAM INSIDE A RIDE (the lead's order kp146
// of Dec 13, 2026, 3:29 PM MT: "one new file that draws the three (the Censers paler curls, the tougher look of
// regular foes, the row of status marks under a bosss bar) under the recorder that
// tests/ui/programs-made.test.ts holds; a failing test first, ONE head"; the row: "THE ROW CLOSES when each of
// the three drawings is measured in a ride with no program made inside it, or a test holds it"; the packs'
// order, NO WAIT INSIDE A RIDE).
// HOW: the library's own renderer (`createStage` of src/core/renderer.ts, as the app makes it) stands on a MADE
// CARD: a card that answers every question the library asks of one and draws nothing. The recorder of the
// programs check (tests/ui/programs-made.mjs, the same text the built page is given) is laid on that card's
// class, so every program the library asks the card to link is kept with the step told last. Before the
// ride's first step the stage draws what the app draws before it: the land's first picture with no step
// taken (the scene's own warm pictures stand in it) and the painter's root, after whose first drawing the
// painter gives the renderer its programs' picture (src/ui/paint.ts, PROGRAMS_BEFORE_A_RIDE). Then the step
// is told and the three are drawn, by the game's own painters on the committed packs and the committed kit, in
// each window of config/showcase.json. The made card also counts the corners it is given to draw and by which
// program, so that a drawing the library skipped is not taken for one that asked for nothing.
// THE ORDER BEFORE THE STEP is the app's own, STATED from its text (src/app/frame-clock.ts: "The land's first
// picture: drawn with no step, and the clock begins after it"); the app itself is not ridden here.
// PICK J111 (game-plan/GAME-PLAN-systems.md has no line of a card's programs; the lead's order above, "under
// the recorder"): the three are drawn by the library itself on a made card, not named by a stand-in that
// walks the tree and says which program each node would ask for: what the library asks is then the library's
// own word. To undo: this file whole.
// NOT HELD HERE, each named: what a real card does (the count on the built page is
// tests/ui/programs-page-check.mjs, with a browser); the firsts of the card other than programs (a test
// turned on, a question of the stencil, a store, a frame); the pictures sent to the card; the boss's bar
// itself, whose words are drawn on a canvas node has none of (the row under it is drawn alone); the pips of a
// mark above the least it shows (the stacks are the rules' to give); a card lost and made again; the regulars
// of the level whose further picture the land's pack holds no frame of (they are drawn in their first, by
// src/world/bodies/further.ts; the test tells how many and which, and draws one the pack does hold). The made
// card tells the library of no uniform and no attribute of a program: what is set on a program is not read
// here, only that it is asked for.
// No number of the game is typed: the window, the level, the bodies, the marks and the settings are the data's.
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container, Texture } from 'pixi.js';
import { levelId, ticksOf } from '../../src/sim/contract/index';
import type { State, WeaponShape } from '../../src/sim/contract/index';
import { settingNumber } from '../../src/data/index';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../src/scenes/level/dev/demo-state';
import type { BodySpec } from '../../src/scenes/level/dev/demo-state';
import { FURTHER_PICTURE, riderRadius, tougherFromLevel } from '../../src/scenes/level/kinds';
import { levelLooks } from '../../src/scenes/level/level-looks';
import { compose } from '../../src/ui/compose';
import { COMMITTED, addressOf, wellOf } from '../../src/ui/kit-register';
import { loadLayout } from '../../src/ui/layouts';
import { ROOM_NAME, ROW_KINDS, markName, partOfKind } from '../../src/ui/status-row';
import { layoutWindow, textScales } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { CENSER_FRAME } from '../../src/world/effects/open';
import { READS_FILES_MS } from './fit/patience';
import { FIRST_STEP, KEEP, judge, recorder } from './programs-made.mjs';
import { PCT, SHOWN, WINDOWS, barBound, barState, fightOfKind, windowOf } from './stills/over3.case';

vi.mock('../../src/world/sheets/load', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../src/world/sheets/load')>();
  return {
    ...real,
    canLoad: () => true,
    // A pack as the loader makes it (src/world/sheets/load.ts), over sheets with no pixels: every frame with its own box and anchor.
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

type Pixi = typeof import('pixi.js');
type Core = typeof import('../../src/core/renderer');
type Paint = typeof import('../../src/ui/paint');
type ViewModule = typeof import('../../src/scenes/level/view');
type Flat = typeof import('../../src/scenes/level/flat-picture');
/** A program as the recorder keeps it, and the record it keeps them in (tests/ui/programs-made.mjs). */
interface Made { step: number; ended: boolean; screen: string | null; texts: string[]; links: number }
interface Seen { list: Made[]; step: number; ended: boolean; screen: string | null }

/** The made card's own numbers: what it answers of every limit, how fine it says it counts, and the first of the numbers it names its words by. No number of the game. */
const LIMIT = 16;
const PRECISION = 23;
const FIRST_WORD = 1;
/** The time of a test that makes a stage and draws a few pictures on it, and of the one that reads the packs (the least of a test that reads carried files). No number of the game. */
const DRAWS_MS = READS_FILES_MS;
/** The test's own sizes of the made smoke and of where the foe stands, in the knight's body. No number of the game. */
const SMOKE_BODIES = 2;
const FOE_BODIES = 4;
/** The pictures drawn after the step: the first, and one more (a thing laid at a tick's second picture is laid too). No number of the game. */
const PICTURES = 2;

/** The first window of config/showcase.json: the one whose facts are told. */
const WINDOW = WINDOWS[0]!;
const textPct = textScales()[0]! * PCT;
/** The bar the row hangs under: the first kind of bar the data has a fight for (tests/ui/stills/over3.case.ts). */
const KIND = Object.keys(fightOfKind)[0] as keyof typeof fightOfKind;
/** The level the land is entered at: the first land's first level of the tougher tier (game-plan/BALANCE.md l.958, the setting read by its name). */
const LEVEL = levelId({ land: 1, level: tougherFromLevel() });
/** The demo's first regular (src/scenes/level/dev/demo-state.ts): the foe takes its size and its health of it, and its body of the level's own rows. */
const REGULAR = PHASE_1_BODIES.find((spec) => spec.form === 'regular')!;
/** The level's regulars that are said in their further picture (src/scenes/level/level-looks.ts), in its order. */
const FURTHER_LOOKS = levelLooks(LEVEL).filter((row) => row.form === REGULAR.form && row.picture === FURTHER_PICTURE).map((row) => row.look);
/** The Censer's id of the data: the look its smoke is listed by. */
const CENSER = 'censer';

/**
 * The card's class: the three calls the recorder reads stand on it by name; every other question is answered
 * by `cardOf`. It keeps the programs in the order of their first link (the order of the recorder's list), the
 * program in use, and, while `counts`, the corners it is given to draw by each.
 */
class Context {
  readonly linked: object[] = [];
  readonly corners = new Map<object, number>();
  counts = false;
  private used: object | null = null;
  shaderSource(_shader: object, _text: string): void { /* the card keeps no text: the recorder does */ }
  attachShader(_program: object, _shader: object): void { /* the card keeps no part: the recorder does */ }
  linkProgram(program: object): void { if (!this.linked.includes(program)) this.linked.push(program); }
  useProgram(program: object | null): void { this.used = program; }
  private given(count: number): void { if (this.counts && this.used !== null) this.corners.set(this.used, (this.corners.get(this.used) ?? 0) + count); }
  drawElements(_mode: number, count: number): void { this.given(count); }
  drawArrays(_mode: number, _first: number, count: number): void { this.given(count); }
  drawElementsInstanced(_mode: number, count: number): void { this.given(count); }
  drawArraysInstanced(_mode: number, _first: number, count: number): void { this.given(count); }
}
/** The older card's class, which the library asks its adapter for to tell the two apart: nothing is one. */
class Older {}

/** A made card: it answers every question the library asks of a card and draws nothing. */
function cardOf(canvas: object, width: number, height: number): Context {
  const named = new Map<string, number>([['NO_ERROR', 0], ['NONE', 0], ['ZERO', 0]]);
  const word = (name: string): number => {
    let n = named.get(name);
    if (n === undefined) { n = FIRST_WORD + named.size; named.set(name, n); }
    return n;
  };
  // The counts the library asks of a linked program: the made card tells of none.
  const COUNTS = ['ACTIVE_UNIFORMS', 'ACTIVE_ATTRIBUTES', 'ACTIVE_UNIFORM_BLOCKS'];
  const answers: Record<string, (...a: unknown[]) => unknown> = {
    getParameter: () => LIMIT,
    getExtension: () => null,
    getSupportedExtensions: () => [],
    getContextAttributes: () => ({ alpha: true, antialias: false, depth: true, stencil: true, premultipliedAlpha: true }),
    getShaderPrecisionFormat: () => ({ precision: PRECISION, rangeMin: PRECISION, rangeMax: PRECISION }),
    getProgramParameter: (_program, name) => (COUNTS.some((count) => word(count) === name) ? 0 : true),
    getShaderParameter: () => true,
    getShaderInfoLog: () => '',
    getProgramInfoLog: () => '',
    getError: () => 0,
    isContextLost: () => false,
    checkFramebufferStatus: () => word('FRAMEBUFFER_COMPLETE'),
    getAttribLocation: () => 0,
    getUniformBlockIndex: () => 0,
    getUniformLocation: () => ({}),
  };
  const fixed: Record<string, unknown> = { canvas, drawingBufferWidth: width, drawingBufferHeight: height, then: undefined };
  return new Proxy(new Context(), {
    get(target, key, receiver) {
      if (typeof key !== 'string' || key in target) return Reflect.get(target, key, receiver) as unknown;
      if (key in fixed) return fixed[key];
      if (/^[A-Z][A-Z0-9_]*$/.test(key)) return word(key);
      if (answers[key]) return answers[key];
      if (key.startsWith('create')) return () => ({});
      return () => undefined;
    },
  });
}

/** What of the three a ride draws after its step. */
interface Three { curls: boolean; tougher: boolean; row: boolean }
const ALL: Three = { curls: true, tougher: true, row: true };
const NONE: Three = { curls: false, tougher: false, row: false };
/**
 * What a ride tells: the recorder's programs sorted by the judge; what stood in the last picture drawn (the
 * frames of the scene's pictures, how many of the five marks' pictures the painter holds); and the corners the
 * card was given after the step, by the program they were drawn by (its line) and the step it was made at.
 */
interface Told { before: Made[]; inside: Made[]; blind: boolean; frames: string[]; marks: number; drawn: { line: string; madeAt: number; corners: number }[] }
/** A program by the lengths of its texts, as the programs check names one. */
const lettersOf = (p: Made): string => `${p.texts.map((text) => text.length).join(' + ')} letters`;
const lineOf = (p: Made): string => `step ${p.step}: ${lettersOf(p)}`;
/** The corners a ride was given by a program more than another ride was, by the program's line: what a drawing added. */
function more(than: Told, now: Told): { line: string; madeAt: number; corners: number }[] {
  const out: { line: string; madeAt: number; corners: number }[] = [];
  for (const row of now.drawn) {
    const was = than.drawn.find((other) => other.line === row.line)?.corners ?? 0;
    if (row.corners > was) out.push({ line: row.line, madeAt: row.madeAt, corners: row.corners - was });
  }
  return out;
}

describe('the three new drawings of T60 make no program inside a ride (row O2141)', () => {
  let pixi: Pixi;
  let core: Core;
  let paint: Paint;
  let viewModule: ViewModule;
  let flat: Flat;
  let kit: ReturnType<Paint['kitOf']>;
  let stood: { shared: boolean; land: boolean; faults: readonly string[] };
  /** The foe, and the frames it wears in its further picture alone; `painted`: the level's regulars the pack holds a further picture of. */
  let foe: BodySpec;
  let furtherOnly: string[] = [];
  const painted: string[] = [];
  const scope: Record<string, unknown> = { WebGL2RenderingContext: Context };
  /** The kit's pictures as the made loader gave them, by their address. */
  const pictures = new Map<string, Texture>();

  beforeAll(async () => {
    vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
    // The app's stage asks whether the card is the browser's second kind by this name; the library's ticker asks for the next frame and is never given one.
    vi.stubGlobal('WebGL2RenderingContext', Context);
    vi.stubGlobal('requestAnimationFrame', () => 0);
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    recorder(scope, KEEP);
    pixi = await import('pixi.js');
    // A canvas that is no card's (a filter asks for one to learn how fine the card counts, and takes the least), and the older card's class.
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never, getWebGLRenderingContext: () => Older as never });
    // The library's parts that stand on a page's document (pointer events, the reader's aids, page elements over the canvas): node has none, and none of them asks a card for a program.
    await pixi.loadEnvironmentExtensions(false);
    pixi.extensions.remove(pixi.EventSystem, pixi.AccessibilitySystem, pixi.DOMPipe);
    core = await import('../../src/core/renderer');
    paint = await import('../../src/ui/paint');
    viewModule = await import('../../src/scenes/level/view');
    flat = await import('../../src/scenes/level/flat-picture');
    // The committed kit, its pictures made with their own sizes and no pixels; told no window, it holds every row's picture (src/ui/paint.ts, kitOf).
    const sizes = new Map<string, readonly [number, number]>();
    for (const row of Object.values(COMMITTED.parts)) if (row.file !== undefined && row.size !== undefined) sizes.set(addressOf(row.file), row.size);
    kit = paint.kitOf(COMMITTED, {
      load: async (address: string) => {
        let one = pictures.get(address);
        if (one === undefined) {
          const [width, height] = sizes.get(address) ?? [FIRST_WORD, FIRST_WORD];
          one = new pixi.Texture({ source: new pixi.TextureSource({ width, height }), label: address });
          pictures.set(address, one);
        }
        return one;
      },
      unload: async () => undefined,
    });
    await kit.ready;
    const world = await import('../../src/world/index');
    const door = world.install('/assets/');
    const shared = await door.ready;
    const land = await door.enter(LEVEL);
    stood = { shared, land, faults: door.faults() };
    // The foe: the first of the level's regulars whose further picture the land's pack holds frames of. A body
    // the pack holds no further picture of is drawn in its first (src/world/bodies/further.ts) and shows nothing new.
    const alone = framesOf(field(WINDOW), WINDOW);
    for (const look of FURTHER_LOOKS) {
      const spec: BodySpec = { ...REGULAR, body: look };
      const first = field(WINDOW);
      placeBody(first, spec, ...foeAt(first));
      const further = field(WINDOW);
      placeBody(further, spec, ...foeAt(further), { tougher: true });
      const firstFrames = framesOf(first, WINDOW);
      const only = [...framesOf(further, WINDOW)].filter((frame) => !alone.has(frame) && !firstFrames.has(frame));
      if (only.length === 0 || ![...firstFrames].some((frame) => !alone.has(frame))) continue;
      painted.push(look);
      if (painted.length > 1) continue;
      foe = spec;
      furtherOnly = only;
    }
  }, READS_FILES_MS);

  /** Where the foe stands: beside the knight, the test's own distance in its body. */
  const foeAt = (state: State): [number, number] => [state.rider.pos.x + riderRadius() * FOE_BODIES, state.rider.pos.y];

  /** The field before a ride's first step: the knight alone. */
  function field(name: string): State {
    const win = windowOf(name);
    const state = demoScene(win.width / win.height).state;
    state.enemies = [];
    state.hazards = [];
    state.shapes = [];
    state.boss = null;
    return state;
  }

  /** The row of status marks under the bar of the first kind, all five shown, and nothing else of the bar. */
  async function rowComposed(name: string): Promise<ReturnType<typeof compose>> {
    const win = windowOf(name);
    const lay = layoutWindow(win);
    const bar = barState(name, KIND, SHOWN);
    const file = await loadLayout(bar.screen, bar.moment, lay.family, textPct);
    const elements = barBound(file, bar.screen, bar.state).filter((element) => element.name === ROOM_NAME || ROW_KINDS.some((kind) => element.name.startsWith(markName(kind))));
    const cut = (part: string): boolean => kit.register.parts[part] !== undefined;
    const well = (piece: Parameters<typeof wellOf>[1], rect: Rect): Rect => wellOf(kit.register, piece, rect);
    return compose({ ...file, elements }, lay, { overScene: true, words, nameOf, deviceScale: win.deviceScale, scroll: {}, cut, well });
  }

  /** The things of a tree that are shown, in the order drawn. */
  function shown(box: Container, into: Container[] = []): Container[] {
    if (!box.visible) return into;
    into.push(box);
    for (const child of box.children as Container[]) shown(child, into);
    return into;
  }

  /** The turn after a drawing, in which the painter gives the renderer its programs' picture. */
  const turn = async (): Promise<void> => {
    await Promise.resolve();
    await new Promise((done) => { setTimeout(done, 0); });
  };

  /**
   * One ride on a card of its own, in the window `name`. `warmed`: before the step the stage draws the land's
   * first picture with no step taken and the painter's root, as the app does; else nothing is drawn before the
   * step. Then the step is told and `what` of the three is laid and drawn. `beside`: a thing of the test's own
   * drawn with them.
   */
  async function ride(name: string, warmed: boolean, what: Three, beside: Container | null = null): Promise<Told> {
    const win = windowOf(name);
    const seen = scope[KEEP] as Seen;
    seen.list.length = 0;
    seen.step = 0;
    const canvas: Record<string, unknown> = { width: win.width, height: win.height, style: {}, addEventListener: () => undefined, removeEventListener: () => undefined };
    const gl = cardOf(canvas, win.width, win.height);
    canvas.getContext = (kind: string) => (kind === 'webgl2' ? gl : null);
    const stage = await core.createStage(canvas as never, win.width, win.height);
    const scene = new viewModule.LevelView();
    scene.resize(win.width, win.height);
    const painter = new paint.ScreenPainter(kit);
    const root = new pixi.Container();
    root.addChild(scene.root, painter.root);
    const state = field(name);
    if (warmed) {
      scene.draw(state, 0);
      stage.renderer.render(root);
      await turn();
    }
    seen.step = FIRST_STEP;
    gl.counts = true;
    const { x, y } = state.rider.pos;
    const body = riderRadius();
    if (what.curls) {
      const tick = state.clock.tick;
      const smoke: WeaponShape = { id: 1, slot: 0, weapon: CENSER, form: 'base', from: tick, until: tick + PICTURES + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape: { kind: 'circle', x, y, r: body * SMOKE_BODIES } };
      state.shapes.push(smoke);
    }
    if (what.tougher) placeBody(state, foe, ...foeAt(state), { tougher: true });
    if (what.row) painter.show(await rowComposed(name), null, null);
    if (beside !== null) root.addChild(beside);
    for (let n = 0; n < PICTURES; n += 1) {
      state.clock.tick += 1;
      state.run.gateTick += 1;
      scene.tick(state, []);
      scene.draw(state, 1);
      stage.renderer.render(root);
      await turn();
    }
    const told = judge(seen.list) as { before: Made[]; inside: Made[]; blind: boolean };
    const frames = shown(scene.root).filter((one) => one instanceof flat.FlatPicture).map((one) => (one as InstanceType<Flat['FlatPicture']>).texture.label ?? '');
    const sources = new Set(ROW_KINDS.map((kind) => pictures.get(addressOf(COMMITTED.parts[partOfKind(kind)]!.file!))?.source));
    const marks = new Set(shown(painter.root).filter((one) => one instanceof pixi.Sprite).map((one) => (one as InstanceType<Pixi['Sprite']>).texture.source).filter((source) => sources.has(source))).size;
    // The card's programs stand in the order of the recorder's list: each at its first link.
    if (gl.linked.length !== seen.list.length) throw new Error(`the card linked ${gl.linked.length} programs and the recorder kept ${seen.list.length}`);
    const drawn = [...gl.corners].map(([program, corners]) => {
      const made = seen.list[gl.linked.indexOf(program)];
      if (made === undefined) throw new Error('the card was given corners by a program it never linked');
      return { line: lettersOf(made), madeAt: made.step, corners };
    });
    stage.renderer.destroy();
    return { before: told.before, inside: told.inside, blind: told.blind, frames, marks, drawn };
  }

  /** The frames of the scene's pictures of a state, with no card: the scene's own tree after one step. */
  function framesOf(state: State, name: string): Set<string> {
    const win = windowOf(name);
    const scene = new viewModule.LevelView();
    scene.resize(win.width, win.height);
    state.clock.tick += 1;
    state.run.gateTick += 1;
    scene.tick(state, []);
    scene.draw(state, 1);
    return new Set(shown(scene.root).filter((one) => one instanceof flat.FlatPicture).map((one) => (one as InstanceType<Flat['FlatPicture']>).texture.label ?? ''));
  }

  it('the packs and the kit stand: the game\'s own painters answer', () => {
    expect(stood).toEqual({ shared: true, land: true, faults: [] });
    expect(kit.faults()).toEqual([]);
  }, READS_FILES_MS);

  it('the three are drawn: the Censer\'s curls, a regular in its further picture, the five marks of the row', async () => {
    const plain = await ride(WINDOW, true, NONE);
    const all = await ride(WINDOW, true, ALL);
    expect(plain.frames).not.toContain(CENSER_FRAME);
    expect(all.frames).toContain(CENSER_FRAME);
    // The further picture: the foe with the word wears frames the same foe without it does not (found before the
    // rides, on the scene's own tree), and the ride's picture holds every one of them.
    expect(painted.length, `the land's pack holds a further picture of none of ${FURTHER_LOOKS.join(', ')}`).toBeGreaterThan(0);
    for (const frame of furtherOnly) expect(all.frames, frame).toContain(frame);
    for (const frame of furtherOnly) expect(plain.frames, frame).not.toContain(frame);
    expect(plain.marks).toBe(0);
    expect(all.marks).toBe(ROW_KINDS.length);
    console.log(`O2141 MEASURED ${WINDOW}: the foe ${foe.body}, its further picture's frames ${furtherOnly.join(', ')}; the curls' frame ${CENSER_FRAME}; marks ${all.marks}`);
    console.log(`O2141 MEASURED ${LEVEL}: of its ${FURTHER_LOOKS.length} regulars said in the further picture, the pack holds one of ${painted.length}: ${painted.join(', ')}; of none: ${FURTHER_LOOKS.filter((look) => !painted.includes(look)).join(', ')}`);
  }, DRAWS_MS);

  it('THE ROW: with what the app draws before a ride\'s first step drawn, the three ask the card for no program inside the ride, in every window', async () => {
    for (const name of WINDOWS) {
      const told = await ride(name, true, ALL);
      expect(told.blind, name).toBe(false);
      expect(told.inside.map(lineOf), name).toEqual([]);
      if (name === WINDOW) console.log(`O2141 MEASURED ${name}: before the step ${told.before.length} programs: ${told.before.map(lettersOf).join('; ')}`);
    }
  }, DRAWS_MS);

  it('each of the three alone: the card is given more corners than for the field without it, by programs made before the step, and none is made inside, in every window', async () => {
    for (const name of WINDOWS) {
      const none = await ride(name, true, NONE);
      for (const [word, what] of [['the curls', { ...NONE, curls: true }], ['the further picture', { ...NONE, tougher: true }], ['the row', { ...NONE, row: true }]] as const) {
        const told = await ride(name, true, what);
        const added = more(none, told);
        expect(told.inside.map(lineOf), `${name}, ${word}`).toEqual([]);
        expect(added.length, `${name}, ${word}: no corner more than the field without it`).toBeGreaterThan(0);
        expect(added.filter((row) => row.madeAt >= FIRST_STEP), `${name}, ${word}`).toEqual([]);
        if (name === WINDOW) console.log(`O2141 MEASURED ${name}, ${word}: ${added.map((row) => `${row.corners} corners more by ${row.line}`).join('; ')}`);
      }
    }
  }, DRAWS_MS);

  it('A CONTROL: on a card that drew nothing before the step, the same drawings are given by programs made inside the ride, and the recorder keeps them there', async () => {
    const told = await ride(WINDOW, false, ALL);
    expect(told.blind).toBe(true);
    expect(told.inside.length).toBeGreaterThan(0);
    expect(told.drawn.length).toBeGreaterThan(0);
    expect(told.drawn.filter((row) => row.madeAt < FIRST_STEP)).toEqual([]);
    console.log(`O2141 CONTROL ${WINDOW}, nothing drawn before the step: ${told.inside.map(lineOf).join('; ')}`);
  }, DRAWS_MS);

  it('A CONTROL: a thing under a filter no one made before the step, drawn beside the three, is one program inside the ride', async () => {
    const under = new pixi.Sprite(pixi.Texture.WHITE);
    under.filters = [new pixi.NoiseFilter()];
    const told = await ride(WINDOW, true, ALL, under);
    expect(told.inside.length).toBe(1);
    console.log(`O2141 CONTROL ${WINDOW}, a noise filter beside the three: ${told.inside.map(lineOf).join('; ')}`);
  }, DRAWS_MS);
});
