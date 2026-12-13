// The count of the washes of the danger marks (kit/REQUESTS.md R28; game-plan/GAME-PLAN-settings.md l.167):
// the gate of src/scenes/level/wash.ts run against counted pixels that follow the two tests of the graphics
// card as WebGL says them, and the view's turns of the gate about the wash parts of the demo scene. Nothing
// here draws: what the graphics card itself makes of the gate is measured in the still of dev/wash-still.mjs.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { settingNumber } from '../../../src/data/index';
import { addHazard, ticksOf } from '../../../src/sim/contract/index';
import type { HazardMark, State } from '../../../src/sim/contract/index';
import { GROUND_SHAPE_LOOKS, MARK_PATCH, isGroundShape, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem, rowOf } from '../../../src/scenes/level/table';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { StoodPictures, standsWhole } from '../../../src/scenes/level/stood-cut';
import { WashGate, WASH_TURN, washDepth } from '../../../src/scenes/level/wash';
import type { WashGl } from '../../../src/scenes/level/wash';
import { PHASE_1_WINDOWS, asAsked, aspectOf, copy, ofTheCap, recorder, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
let pixi: typeof import('pixi.js');

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  // A filter's program asks the page for a canvas to learn the card's float precision (the ground looks'
  // layer, R70); here there is no page, and a canvas with no context is the engine's 'not known'.
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

const CAP = settingNumber('mark_overlap_wash_cap');
/** A colour of the test painter's parts: no colour of the game. */
const WHITE = 0xffffff;
/** The limit of a test of the casts, in milliseconds: it reads no pack and rides no loop (a named number of its own). */
const TEST_MS = 60_000;

/** The words of WebGL the gate uses, each a number of its own: the gate reads them from what it is handed. */
let word = 0;
const WORDS = {
  STENCIL_TEST: ++word, DEPTH_TEST: ++word, GREATER: ++word, NOTEQUAL: ++word, LESS: ++word, KEEP: ++word, INCR: ++word,
  // Two bits of their own, as the two buffers are in a clear.
  STENCIL_BUFFER_BIT: 1, DEPTH_BUFFER_BIT: 2,
} as const;

/**
 * A row of pixels with a stencil and a depth, and the two tests of a fragment as WebGL 2 says them: the
 * stencil test first (its comparison is of the reference against the stored count), then the depth test, then
 * the stencil's word for what passed both. Every part of the scene is drawn at the depth 0 between -1 and 1,
 * so a fragment's depth is the middle of the range.
 */
class Pixels {
  readonly gl: WashGl;
  readonly calls: string[] = [];
  private readonly stencil: number[];
  private readonly depth: number[];
  private on = new Set<number>();
  private func: number = 0;
  private ref = 0;
  private funcMask = 0;
  private writeMask = 0;
  private ops = [0, 0, 0];
  private depthFunc: number = WORDS.LESS;
  private depthWrite = true;
  private range = [0, 1];
  private clearS = 0;
  private clearD = 1;

  constructor(count: number) {
    this.stencil = new Array<number>(count).fill(0);
    this.depth = new Array<number>(count).fill(1);
    const say = (name: string): void => { this.calls.push(name); };
    this.gl = {
      ...WORDS,
      enable: (cap: number) => { say('enable'); this.on.add(cap); },
      disable: (cap: number) => { say('disable'); this.on.delete(cap); },
      stencilMask: (mask: number) => { say('stencilMask'); this.writeMask = mask; },
      stencilFunc: (func: number, ref: number, mask: number) => { say('stencilFunc'); this.func = func; this.ref = ref; this.funcMask = mask; },
      stencilOp: (fail: number, zfail: number, zpass: number) => { say('stencilOp'); this.ops = [fail, zfail, zpass]; },
      clearStencil: (s: number) => { say('clearStencil'); this.clearS = s; },
      clearDepth: (d: number) => { say('clearDepth'); this.clearD = d; },
      clear: (bits: number) => {
        say('clear');
        if (bits & WORDS.STENCIL_BUFFER_BIT) for (let i = 0; i < this.stencil.length; i++) this.stencil[i] = (this.stencil[i]! & ~this.writeMask) | (this.clearS & this.writeMask);
        if (bits & WORDS.DEPTH_BUFFER_BIT && this.depthWrite) this.depth.fill(this.clearD);
      },
      depthFunc: (func: number) => { say('depthFunc'); this.depthFunc = func; },
      depthMask: (flag: boolean) => { say('depthMask'); this.depthWrite = flag; },
      depthRange: (near: number, far: number) => { say('depthRange'); this.range = [near, far]; },
    } as unknown as WashGl;
  }

  private compare(func: number, a: number, b: number): boolean {
    if (func === WORDS.GREATER) return a > b;
    if (func === WORDS.NOTEQUAL) return a !== b;
    if (func === WORDS.LESS) return a < b;
    throw new Error(`The pixels have no comparison ${func}`);
  }

  private write(at: number, op: number): void {
    if (op === WORDS.KEEP) return;
    if (op !== WORDS.INCR) throw new Error(`The pixels have no stencil word ${op}`);
    const most = this.funcMask;
    const next = Math.min(this.stencil[at]! + 1, most);
    this.stencil[at] = (this.stencil[at]! & ~this.writeMask) | (next & this.writeMask);
  }

  /** One fragment of a part on a pixel; true where its colour is laid. */
  fragment(at: number): boolean {
    if (this.on.has(WORDS.STENCIL_TEST) && !this.compare(this.func, this.ref & this.funcMask, this.stencil[at]! & this.funcMask)) {
      this.write(at, this.ops[0]!);
      return false;
    }
    const z = (this.range[0]! + this.range[1]!) / 2;
    if (this.on.has(WORDS.DEPTH_TEST)) {
      if (!this.compare(this.depthFunc, z, this.depth[at]!)) {
        if (this.on.has(WORDS.STENCIL_TEST)) this.write(at, this.ops[1]!);
        return false;
      }
      if (this.depthWrite) this.depth[at] = z;
    }
    if (this.on.has(WORDS.STENCIL_TEST)) this.write(at, this.ops[2]!);
    return true;
  }

  get testsOn(): number {
    return this.on.size;
  }

  get rangeNow(): readonly number[] {
    return this.range;
  }

  get depthFuncNow(): number {
    return this.depthFunc;
  }
}

/** How many of the bits of a pixel's number are set: the marks over it, where mark `m` lies on the pixels with bit `m`. */
function bits(n: number): number {
  let count = 0;
  for (let v = n; v > 0; v >>= 1) count += v & 1;
  return count;
}

describe('the count of the washes of the danger marks (R28)', () => {
  // Marks enough to lie the cap and three more over one pixel, and a pixel for every way they can lie over each other.
  const marks = CAP + 3;
  const pixels = 1 << marks;

  it('lays a wash on a pixel until mark_overlap_wash_cap washes lie there, in the order painted, and never more', () => {
    const px = new Pixels(pixels);
    const gate = new WashGate();
    const laid: number[][] = Array.from({ length: pixels }, () => []);
    for (let m = 0; m < marks; m++) {
      gate.before(px.gl, m + 1, CAP, m === 0);
      for (let at = 0; at < pixels; at++) if (at & (1 << m) && px.fragment(at)) laid[at]!.push(m);
      // Between two washes a mark's fronts and lines are laid: every one of them, on every pixel, whatever lies there.
      gate.after(px.gl);
      for (let at = 0; at < pixels; at++) expect(px.fragment(at)).toBe(true);
    }
    expect(gate.end(px.gl)).toBe(true);
    for (let at = 0; at < pixels; at++) {
      const over = [...Array(marks).keys()].filter((m) => at & (1 << m));
      expect(over.length).toBe(bits(at));
      // The first of them in the order painted, up to the cap: a later one is held back, an earlier never.
      expect(laid[at]).toEqual(over.slice(0, CAP));
    }
    // The cap is met and passed somewhere, or nothing was proved.
    expect(laid.some((l, at) => bits(at) > CAP && l.length === CAP)).toBe(true);
  });

  it('lays and counts once the parts of one mark that lie over each other', () => {
    const px = new Pixels(1);
    const gate = new WashGate();
    const laid: number[] = [];
    // Every mark lays three parts over the one pixel: a seam between the pieces of its wash.
    for (let m = 1; m <= CAP + 1; m++) {
      gate.before(px.gl, m, CAP, m === 1);
      let count = 0;
      for (let part = 0; part < CAP + 1; part++) if (px.fragment(0)) count++;
      laid.push(count);
      gate.after(px.gl);
    }
    gate.end(px.gl);
    expect(laid).toEqual([...Array<number>(CAP).fill(1), 0]);
  });

  it('gives each mark a depth of its own, above 0 and under the cleared depth', () => {
    const depths = new Set<number>();
    for (let m = 1; m <= pixels; m++) {
      const d = washDepth(m);
      expect(d).toBeGreaterThan(0);
      expect(d).toBeLessThan(1);
      expect(washDepth(m)).toBe(d);
      depths.add(d);
    }
    expect(depths.size).toBe(pixels);
  });

  it('holds nothing back once it is closed, and starts the next picture from nothing', () => {
    const px = new Pixels(1);
    const gate = new WashGate();
    expect(gate.open).toBe(false);
    // Ended before it was ever opened: nothing is asked of the graphics card.
    expect(gate.end(px.gl)).toBe(false);
    expect(px.calls.length).toBe(0);
    for (let m = 1; m <= CAP + 1; m++) {
      gate.before(px.gl, m, CAP, m === 1);
      px.fragment(0);
    }
    expect(gate.open).toBe(true);
    gate.after(px.gl);
    expect(gate.open).toBe(false);
    // Closed: the two tests are off, the depth's range and comparison are WebGL's own, and every part is laid.
    expect(px.testsOn).toBe(0);
    expect(px.rangeNow).toEqual([0, 1]);
    expect(px.depthFuncNow).toBe(WORDS.LESS);
    for (let part = 0; part <= CAP; part++) expect(px.fragment(0)).toBe(true);
    // A second closing does nothing.
    const calls = px.calls.length;
    gate.after(px.gl);
    expect(px.calls.length).toBe(calls);
    // The same picture goes on: the count stands, and one more wash is held back.
    gate.before(px.gl, CAP + 2, CAP, false);
    expect(px.fragment(0)).toBe(false);
    // The picture ended with the gate open: it is closed, and a second ending does nothing.
    expect(gate.end(px.gl)).toBe(true);
    expect(gate.open).toBe(false);
    expect(px.testsOn).toBe(0);
    expect(gate.end(px.gl)).toBe(false);
    // The next picture: the same marks lay as they did in the first, whether or not its first wash says it is the first.
    for (const fresh of [true, false]) {
      for (let m = 1; m <= CAP + 1; m++) {
        gate.before(px.gl, m, CAP, fresh && m === 1);
        expect(px.fragment(0)).toBe(m <= CAP);
        gate.after(px.gl);
      }
      gate.end(px.gl);
    }
    // A picture whose ending was never drawn: the first wash of the next clears what it left.
    gate.before(px.gl, 1, CAP, true);
    for (let m = 1; m <= CAP; m++) { gate.before(px.gl, m, CAP, false); px.fragment(0); }
    gate.after(px.gl);
    gate.before(px.gl, 1, CAP, true);
    expect(px.fragment(0)).toBe(true);
    gate.end(px.gl);
  });

  it('throws by name on a mark or a cap under 1', () => {
    const px = new Pixels(1);
    expect(() => new WashGate().before(px.gl, 0, CAP, true)).toThrow(/A mark's number/);
    expect(() => new WashGate().before(px.gl, 1, 0, true)).toThrow(/most washes/);
    expect(px.calls.length).toBe(0);
  });
});

describe('the view\'s turns of the wash\'s gate (R28)', () => {
  /**
   * What the table lays for the demo scene through a sink that counts: each part, and whether it is a wash
   * and of which thing. A mark's line is laid as the view lays it: less what the standing solids laid
   * before it (src/scenes/level/stood-cut.ts; the lead's ruling of Dec 5, 2026, 7:43 AM MT), with the
   * screen's two lengths of the window, which the cut's measures are summed from.
   */
  function expected(name: string): { wash: boolean; item: number }[] {
    return laidFor(name, () => {}).parts;
  }

  /** The same for the demo scene after `prepare` has made its state, and the list the parts were laid from. */
  function laidFor(name: string, prepare: (state: State) => void, lay: (item: DrawItem, sink: PictureSink) => void = (item, sink) => rowOf(item.kind).parts(item, sink)): { parts: { wash: boolean; item: number }[]; list: DrawItem[] } {
    const dev = demoScene(aspectOf(name));
    prepare(dev.state);
    const model = new SceneModel();
    model.tick(dev.state, dev.events);
    // The window's point and pixel in L, read from a picture of the view's own.
    const size = windowPx(name);
    const probe = new viewModule.LevelView();
    probe.resize(size.width, size.height);
    probe.tick(dev.state, dev.events);
    probe.draw(dev.state, 0.5);
    const lengths = { pointL: probe.pointL(), pixelL: probe.pixelL() };
    probe.destroy();
    const stood = new StoodPictures();
    const out: { wash: boolean; item: number }[] = [];
    const list = copy(model.list(dev.state, 0.5));
    list.forEach((item, i) => {
      const rec = recorder();
      const washed: boolean[] = [];
      const add = rec.sink.add;
      const sink = {
        ...rec.sink,
        ...lengths,
        add: (...a: Parameters<typeof add>) => { washed.push(false); add(...a); },
        wash: (...a: Parameters<typeof add>) => { washed.push(true); add(...a); },
      };
      lay(item, item.line === true ? stood.lineSink(sink) : sink);
      if (standsWhole(item)) {
        stood.begin();
        for (const p of rec.parts) stood.shape(p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.alpha);
      }
      rec.parts.forEach((p, k) => { if (p.sx !== 0 && p.sy !== 0 && p.alpha > 0) out.push({ wash: washed[k]!, item: i }); });
    });
    return { parts: out, list };
  }

  /** A stand-in for PixiJS's renderer: the pixels' WebGL, and what the view asks of the renderer about the gate. */
  function renderer(px: Pixels, held: boolean) {
    const asked = { buffers: 0, forgot: 0, forced: 0 };
    return {
      asked,
      it: {
        gl: px.gl,
        renderTarget: {
          renderTarget: {},
          ensureDepthStencil: () => { asked.buffers++; },
          getGpuRenderTarget: () => ({ stencilMode: held ? pixi.STENCIL_MODES.MASK_ACTIVE : pixi.STENCIL_MODES.DISABLED }),
        },
        stencil: { resetState: () => { asked.forgot++; } },
        // The depth's test and mask laid again as the engine believes them, not its whole state (row O2716,
        // turn-keeps-face.test.ts): `forced` counts the times the depth's test was laid.
        state: { stateId: 0, setDepthTest: () => { asked.forced++; }, setDepthMask: () => undefined },
      },
    };
  }

  /**
   * The world's children drawn in their order against one pixel that every part covers: for each part shown,
   * whether the gate stood open, at which depth, and whether the part was laid on the pixel.
   */
  function drawn(scene: InstanceType<ViewModule['LevelView']>, px: Pixels, r: ReturnType<typeof renderer>): { open: boolean; depth: number; laid: boolean }[] {
    const out: { open: boolean; depth: number; laid: boolean }[] = [];
    const kids = (scene.root.children[0] as Container).children as Container[];
    // As asked: what the dim lays about its bit in the picture's own layer is no part of the list either (row
    // O2162, the clause widened: the line of a weapon's stand-in is laid twice in a picture that holds a mark).
    const asked = new Set(asAsked(kids));
    for (const c of kids) {
      // The ground cap's own turns and its picture (ground-cap.ts) are no parts of the list and no turns of the gate.
      if (!c.visible || ofTheCap(c)) continue;
      if (c.label === WASH_TURN) (c as unknown as { render(renderer: unknown): void }).render(r.it);
      else if (!asked.has(c)) continue;
      // The ground looks' layer (view.ts, GROUND_LAYER; R70) is no part: its parts are drawn in its place.
      // As asked: what the dim lays about its bit there is no part of the list (row O2162; run.ts, asAsked).
      else if (c.label === viewModule.GROUND_LAYER) for (const g of asAsked(c.children as Container[])) { if (g.visible) out.push({ open: px.testsOn > 0, depth: px.rangeNow[0]!, laid: px.fragment(0) }); }
      else out.push({ open: px.testsOn > 0, depth: px.rangeNow[0]!, laid: px.fragment(0) });
    }
    return out;
  }

  it('opens the gate for the wash parts the table lays and for no other part, one depth a mark, and closes it after', () => {
    for (const name of PHASE_1_WINDOWS) {
      const want = expected(name);
      // The demo scene holds marks whose tells run, or nothing is proved.
      const marks = new Set(want.filter((p) => p.wash).map((p) => p.item));
      expect(marks.size).toBeGreaterThan(1);
      const dev = demoScene(aspectOf(name));
      const size = windowPx(name);
      const scene = new viewModule.LevelView();
      scene.resize(size.width, size.height);
      scene.tick(dev.state, dev.events);
      // Twice: the second picture finds the turns of the first in their places.
      for (let round = 0; round < 2; round++) {
        scene.draw(dev.state, 0.5);
        const px = new Pixels(1);
        const r = renderer(px, false);
        const got = drawn(scene, px, r);
        expect(got.length).toBe(want.length);
        expect(got.map((g) => g.open)).toEqual(want.map((w) => w.wash));
        const depthOf = new Map<number, number>();
        got.forEach((g, i) => {
          if (!want[i]!.wash) return;
          const item = want[i]!.item;
          if (!depthOf.has(item)) depthOf.set(item, g.depth);
          expect(g.depth).toBe(depthOf.get(item));
        });
        expect(new Set(depthOf.values()).size).toBe(marks.size);
        // On a pixel under every part: all that is no wash is laid; of the washes, the first part of each of
        // the first mark_overlap_wash_cap marks, and nothing of a mark after them. The count stands across
        // the fronts and lines laid between two marks' washes.
        const order = [...marks];
        const first = new Map<number, number>();
        want.forEach((w, i) => { if (w.wash && !first.has(w.item)) first.set(w.item, i); });
        expect(marks.size).toBeGreaterThan(CAP);
        expect(got.map((g) => g.laid)).toEqual(want.map((w, i) => !w.wash || (order.indexOf(w.item) < CAP && first.get(w.item) === i)));
        // After the last part the gate is shut, and PixiJS was told each time it shut.
        expect(px.testsOn).toBe(0);
        expect(r.asked.forgot).toBe(r.asked.forced);
        expect(r.asked.forgot).toBeGreaterThan(0);
        // The picture's count is ended: a part laid after it is laid.
        expect(px.fragment(0)).toBe(true);
      }
      scene.destroy();
    }
  });

  it('shuts the gate before the ground looks\' layer where a wash stood open before it (R70): no part of the layer is counted as a wash', () => {
    const name = PHASE_1_WINDOWS[0];
    const dev = demoScene(aspectOf(name));
    // One mark at the first moment of its tell, a cone from its point: its front has not left the point, so
    // its wash is its last part (what the table lays is read below, not believed); and after it in the
    // list a ground look of the knight's weapons.
    const R = riderRadius();
    const { x, y } = dev.state.rider.pos;
    const tick = dev.state.clock.tick;
    const span = ticksOf(settingNumber('arrival_grace_s'));
    dev.state.hazards = [];
    addHazard(dev.state, { ownerId: -1, owner: 'boss', attack: 'a test', class: 'Hit', phase: 'tell', shape: { kind: 'sector', x, y, rInner: 0, rOuter: R * 2, dir: 0, halfAngle: Math.PI / 4 }, tellAt: tick, liveAt: tick + span, endAt: tick + span * 2, once: false, own: {} });
    dev.state.shapes = [{ id: 1, slot: 0, weapon: GROUND_SHAPE_LOOKS[0]!, form: 'base', from: tick, until: tick + span, phase: 'live', shape: { kind: 'circle', x, y, r: R } }];
    const model = new SceneModel();
    model.tick(dev.state, dev.events);
    // What the table lays, in the list's order: a wash, a part that is none, or a part of a ground look.
    const want: ('wash' | 'plain' | 'ground')[] = [];
    for (const item of copy(model.list(dev.state, 0))) {
      const rec = recorder();
      const washed: boolean[] = [];
      const add = rec.sink.add;
      rowOf(item.kind).parts(item, { ...rec.sink, add: (...a) => { washed.push(false); add(...a); }, wash: (...a) => { washed.push(true); add(...a); } });
      const ground = item.kind === 'shape' && isGroundShape(item.look);
      rec.parts.forEach((p, k) => { if (p.sx !== 0 && p.sy !== 0 && p.alpha > 0) want.push(ground ? 'ground' : washed[k]! ? 'wash' : 'plain'); });
    }
    const first = want.indexOf('ground');
    // The state is the one the test is about: a wash right before the first ground part, or nothing is proved.
    expect(first).toBeGreaterThan(0);
    expect(want[first - 1]).toBe('wash');
    const size = windowPx(name);
    const scene = new viewModule.LevelView();
    scene.resize(size.width, size.height);
    scene.tick(dev.state, dev.events);
    for (let round = 0; round < 2; round++) {
      scene.draw(dev.state, 0);
      const px = new Pixels(1);
      const r = renderer(px, false);
      const got = drawn(scene, px, r);
      expect(got.length).toBe(want.length);
      // The gate stands open for the washes and for no other part: not for a part of the ground looks' layer.
      expect(got.map((g) => g.open)).toEqual(want.map((w) => w === 'wash'));
      expect(got[first]!.laid).toBe(true);
      expect(px.testsOn).toBe(0);
      expect(r.asked.forgot).toBe(r.asked.forced);
    }
    // RED CONTROL: with the turn before the layer taken out of the picture, the layer's part is drawn with
    // the gate open, and this test's judge says so.
    const box = scene.root.children[0] as Container;
    const layer = (box.children as Container[]).find((c) => c.label === viewModule.GROUND_LAYER)!;
    // Right before the layer, with the cap's own turn between the two (ground-cap.ts).
    const turn = (box.children as Container[]).slice(0, box.getChildIndex(layer)).filter((c) => !ofTheCap(c)).pop()!;
    expect(turn.label).toBe(WASH_TURN);
    expect(turn.visible).toBe(true);
    turn.visible = false;
    const px = new Pixels(1);
    expect(drawn(scene, px, renderer(px, false))[first]!.open).toBe(true);
    scene.destroy();
  });

  it('leaves the graphics card alone where a mask holds the stencil: the washes are laid uncounted', () => {
    const name = PHASE_1_WINDOWS[0];
    const dev = demoScene(aspectOf(name));
    const size = windowPx(name);
    const scene = new viewModule.LevelView();
    scene.resize(size.width, size.height);
    scene.tick(dev.state, dev.events);
    scene.draw(dev.state, 0.5);
    const px = new Pixels(1);
    const r = renderer(px, true);
    const got = drawn(scene, px, r);
    expect(got.length).toBe(expected(name).length);
    expect(got.some((g) => g.open)).toBe(false);
    expect(px.calls.length).toBe(0);
    expect(r.asked.forgot).toBe(0);
    scene.destroy();
  });

  it('shows no turn of the gate in a picture with no wash, and none after reset()', () => {
    const name = PHASE_1_WINDOWS[0];
    const dev = demoScene(aspectOf(name));
    const size = windowPx(name);
    const scene = new viewModule.LevelView();
    scene.resize(size.width, size.height);
    scene.tick(dev.state, dev.events);
    scene.draw(dev.state, 0.5);
    const turns = (): Container[] => ((scene.root.children[0] as Container).children as Container[]).filter((c) => c.label === WASH_TURN && c.visible);
    expect(turns().length).toBeGreaterThan(0);
    const bare = { ...dev.state, hazards: [] };
    scene.draw(bare, 0.5);
    expect(turns().length).toBe(0);
    scene.draw(dev.state, 0.5);
    expect(turns().length).toBeGreaterThan(0);
    scene.reset();
    expect(turns().length).toBe(0);
    scene.destroy();
  });

  // THE PATCHES OF ONE CAST ARE ONE WASH AT THE GATE (the marks' painter's ask of Dec 5, 2026, 8:50 AM MT, on
  // the lead's word of 5:37 AM MT that the join of two patches rides T48 with the patch's one field; kinds.ts,
  // DrawItem.cast): the items of a picture that carry the SAME `cast` array are laid under ONE mark's number,
  // so that where two patches' washes lap (a seam) the wash lies and counts once (wash.ts), and a cast counts
  // once against mark_overlap_wash_cap, "as one hazard should". Two casts are two marks.
  describe('the patches of one cast are one wash', () => {
    /** The made patches, in the knight's radii and in ticks: the test's own, no number of the game. */
    const AT = { r: 2, step: 3, span: 30 } as const;
    /** How many patches a made cast holds, and how many casts are made. */
    const OF_A_CAST = 2;
    const CASTS = 2;

    /** The demo state with no hazard but `CASTS` casts of `OF_A_CAST` live patches each, every disc over the knight. */
    function casts(state: State): void {
      state.hazards = [];
      const tick = state.clock.tick;
      const { x, y } = state.rider.pos;
      const r = settingNumber('rider_body_radius_L');
      for (let c = 0; c < CASTS; c++) {
        let cast: number | undefined;
        for (let i = 0; i < OF_A_CAST; i++) {
          const shape = { kind: 'circle' as const, x: x + (c * OF_A_CAST + i) * (r / AT.step), y, r: r * AT.r };
          const h = addHazard(state, {
            ownerId: -1, owner: 'enemies', attack: 'a patch of the test', class: 'Hit', phase: 'live',
            shape, liveAt: tick, endAt: tick + AT.span, once: false, own: {}, tellAt: tick - AT.span,
            mark: { kind: MARK_PATCH as HazardMark['kind'], shape: { ...shape }, from: tick - AT.span },
          });
          // "A hazard id of the cast serves" (types.ts, Hazard.group): the first one's.
          if (cast === undefined) cast = h.id;
          h.group = cast;
        }
      }
    }

    /**
     * A painter of the test's for every danger mark, as the marks' painter is for a patch (the scene's own
     * stand-in lays a wash in a tell alone, table.ts): a live mark's disc as a wash, its line as a plain part.
     */
    const washes: WorldPainter = (it, sink) => {
      if (it.line === true) sink.add('disc', it.x, it.y, it.size, it.size, 0, WHITE, 1);
      else (sink.wash ?? sink.add)('discBig', it.x, it.y, it.size, it.size, 0, WHITE, 1);
    };
    /** The item laid as the view lays it: by the painter that answers for it (table.ts, layItem). */
    const viewLay = (item: DrawItem, sink: PictureSink): void => { layItem(item, sink); };
    beforeEach(() => register('hazard', ANY, ANY, washes));
    afterEach(() => unregister('hazard', ANY, ANY));

    it('lays every wash part of a cast at one depth with no turn of the gate between two patches of it, and two casts at two depths', () => {
      for (const name of PHASE_1_WINDOWS) {
        const want = laidFor(name, casts, viewLay);
        // The made picture holds the casts, each on more than one item with a wash, or nothing is proved.
        const castOf = (i: number): DrawItem['cast'] => want.list[i]!.cast;
        const washed = want.parts.filter((p) => p.wash);
        const arrays = new Set(washed.map((p) => castOf(p.item)));
        expect(arrays.has(undefined)).toBe(false);
        expect(arrays.size).toBe(CASTS);
        for (const a of arrays) expect(new Set(washed.filter((p) => castOf(p.item) === a).map((p) => p.item)).size).toBe(OF_A_CAST);

        const dev = demoScene(aspectOf(name));
        casts(dev.state);
        const size = windowPx(name);
        const scene = new viewModule.LevelView();
        scene.resize(size.width, size.height);
        scene.tick(dev.state, dev.events);
        for (let round = 0; round < 2; round++) {
          scene.draw(dev.state, 0.5);
          const px = new Pixels(1);
          const got = drawn(scene, px, renderer(px, false));
          expect(got.length).toBe(want.parts.length);
          // One depth a cast, another for another cast.
          const depthOf = new Map<DrawItem['cast'], number>();
          got.forEach((g, i) => {
            const w = want.parts[i]!;
            if (!w.wash) return;
            expect(g.open).toBe(true);
            const a = castOf(w.item);
            if (!depthOf.has(a)) depthOf.set(a, g.depth);
            expect(g.depth, `a wash part of the item ${w.item}`).toBe(depthOf.get(a));
          });
          expect(new Set(depthOf.values()).size).toBe(CASTS);
          // On a pixel under every part: of the washes, the FIRST part of each cast alone is laid (a cast
          // counts once against the cap, and its second patch lays nothing where its first lies).
          expect(CASTS).toBeLessThanOrEqual(CAP);
          const first = new Map<DrawItem['cast'], number>();
          want.parts.forEach((w, i) => { if (w.wash && !first.has(castOf(w.item))) first.set(castOf(w.item), i); });
          expect(got.map((g) => g.laid)).toEqual(want.parts.map((w, i) => !w.wash || first.get(castOf(w.item)) === i));
          // No turn of the gate stands between two wash parts of one cast that follow each other.
          const kids = ((scene.root.children[0] as Container).children as Container[]).filter((c) => c.visible && !ofTheCap(c));
          let k = -1;
          let before: { wash: boolean; item: number } | undefined;
          let turned = false;
          // As asked: what the dim lays about its bit is no part of the list (run.ts, asAsked); a turn of the
          // gate there is a turn still.
          const asked = new Set(asAsked(kids));
          for (const c of kids) {
            if (c.label === WASH_TURN) { turned = true; continue; }
            if (!asked.has(c)) continue;
            // The ground looks' layer holds no wash of a patch here: its parts are passed by, one for one.
            const n = c.label === viewModule.GROUND_LAYER ? (c.children as Container[]).filter((g) => g.visible).length : 1;
            for (let j = 0; j < n; j++) {
              k++;
              const w = want.parts[k]!;
              if (before?.wash && w.wash && castOf(before.item) === castOf(w.item)) expect(turned, `a turn before the part ${k}`).toBe(false);
              before = w;
              turned = false;
            }
          }
          expect(k).toBe(want.parts.length - 1);
        }
        scene.destroy();
      }
    }, TEST_MS);

    it('the red control: the same patches with no cast (each its own group) are a mark each, as before', () => {
      const name = PHASE_1_WINDOWS[0];
      const loose = (state: State): void => { casts(state); for (const h of state.hazards) h.group = h.id; };
      const want = laidFor(name, loose, viewLay);
      const washed = want.parts.filter((p) => p.wash);
      for (const p of washed) expect(want.list[p.item]!.cast).toBeUndefined();
      const marks = new Set(washed.map((p) => p.item));
      expect(marks.size).toBe(CASTS * OF_A_CAST);
      const dev = demoScene(aspectOf(name));
      loose(dev.state);
      const size = windowPx(name);
      const scene = new viewModule.LevelView();
      scene.resize(size.width, size.height);
      scene.tick(dev.state, dev.events);
      scene.draw(dev.state, 0.5);
      const px = new Pixels(1);
      const got = drawn(scene, px, renderer(px, false));
      const depths = new Map<number, number>();
      got.forEach((g, i) => { const w = want.parts[i]!; if (w.wash && !depths.has(w.item)) depths.set(w.item, g.depth); });
      expect(new Set(depths.values()).size).toBe(marks.size);
      scene.destroy();
    }, TEST_MS);
  });
});
