// The dim of the listed weapons' pictures inside a danger mark and round a drawn missile (kit/REQUESTS.md
// R88; game-plan/BALANCE-weapons.md l.1208 to l.1210, `effect_in_mark_alpha`): the turns of
// src/scenes/level/dim.ts run against counted pixels that follow the stencil's test as WebGL says it, beside
// the wash's own count (wash.ts) in the same stencil. Nothing here draws: what the graphics card makes of it
// is measured on the built dev page (work/reports/scene_builder.md).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { COUNT_BITS, DIM_BIT, DIM_MODES, turnDim } from '../../../src/scenes/level/dim';
import type { DimGl, DimMode } from '../../../src/scenes/level/dim';
import { WashGate } from '../../../src/scenes/level/wash';
import type { WashGl } from '../../../src/scenes/level/wash';
import { listedInMarkShare } from '../../../src/scenes/level/kinds';

/** A test's own limit: nothing here rides the loop or reads a pack. */
const TEST_MS = 60_000;

let word = 0;
const WORDS = {
  STENCIL_TEST: ++word, DEPTH_TEST: ++word, GREATER: ++word, NOTEQUAL: ++word, LESS: ++word, KEEP: ++word, INCR: ++word,
  ALWAYS: ++word, EQUAL: ++word, REPLACE: ++word,
  STENCIL_BUFFER_BIT: 1, DEPTH_BUFFER_BIT: 2,
} as const;

/** Every bit of a stencil of eight: the two shares together, read from the module's own words. */
const ALL = DIM_BIT | COUNT_BITS;

/** A row of pixels with a stencil and a colour count, and the stencil's test of a fragment as WebGL 2 says it. */
class Pixels {
  readonly gl: DimGl & WashGl;
  readonly stencil: number[];
  /** What was laid on each pixel: the strengths, in order. */
  readonly laid: number[][];
  private on = new Set<number>();
  private func: number = WORDS.ALWAYS;
  private ref = 0;
  private funcMask = ALL;
  private writeMask = ALL;
  private ops: number[] = [WORDS.KEEP, WORDS.KEEP, WORDS.KEEP];
  private clearS = 0;
  private colour = true;

  constructor(count: number) {
    this.stencil = new Array<number>(count).fill(0);
    this.laid = Array.from({ length: count }, () => []);
    const none = (): void => undefined;
    this.gl = {
      ...WORDS,
      enable: (cap: number) => { this.on.add(cap); },
      disable: (cap: number) => { this.on.delete(cap); },
      stencilMask: (mask: number) => { this.writeMask = mask; },
      stencilFunc: (func: number, ref: number, mask: number) => { this.func = func; this.ref = ref; this.funcMask = mask; },
      stencilOp: (fail: number, zfail: number, zpass: number) => { this.ops = [fail, zfail, zpass]; },
      clearStencil: (s: number) => { this.clearS = s; },
      clear: (bits: number) => {
        if (bits & WORDS.STENCIL_BUFFER_BIT) for (let i = 0; i < this.stencil.length; i++) this.stencil[i] = (this.stencil[i]! & ~this.writeMask) | (this.clearS & this.writeMask);
      },
      colorMask: (r: boolean) => { this.colour = r; },
      // The wash's depth words: every part of the test is laid at one depth and the depth test is not modelled.
      clearDepth: none, depthFunc: none, depthMask: none, depthRange: none,
    } as unknown as DimGl & WashGl;
  }

  private passes(at: number): boolean {
    const a = this.ref & this.funcMask;
    const b = this.stencil[at]! & this.funcMask;
    if (this.func === WORDS.ALWAYS) return true;
    if (this.func === WORDS.EQUAL) return a === b;
    if (this.func === WORDS.NOTEQUAL) return a !== b;
    if (this.func === WORDS.GREATER) return a > b;
    throw new Error(`The pixels have no comparison ${this.func}`);
  }

  private write(at: number, op: number): void {
    if (op === WORDS.KEEP) return;
    let next: number;
    if (op === WORDS.REPLACE) next = this.ref;
    else if (op === WORDS.INCR) next = Math.min(this.stencil[at]! + 1, ALL);
    else throw new Error(`The pixels have no stencil word ${op}`);
    this.stencil[at] = (this.stencil[at]! & ~this.writeMask) | (next & this.writeMask);
  }

  /** A part of the strength `alpha` over the pixels `from` to `to` (the last not held). */
  part(from: number, to: number, alpha: number): void {
    for (let at = from; at < to; at++) {
      if (this.on.has(WORDS.STENCIL_TEST)) {
        if (!this.passes(at)) { this.write(at, this.ops[0]!); continue; }
        this.write(at, this.ops[2]!);
      }
      if (this.colour) this.laid[at]!.push(alpha);
    }
  }

  get testOn(): boolean { return this.on.has(WORDS.STENCIL_TEST); }
  get colourOn(): boolean { return this.colour; }
}

/** The count of the test's pixels and a strength a listed part asks: the test's own, no numbers of the game. */
const COUNT = 12;
const ASKED = 1 / 2;
const SHARE = settingNumber('effect_in_mark_alpha');

/** A picture: a mark over the pixels 2..6 and another over 4..8, then a listed part over 0..10, laid twice about the bit. */
function picture(px: Pixels, held: boolean, turn: (mode: DimMode) => void): void {
  turn('write');
  px.part(2, 6, 1);
  px.part(4, 8, 1);
  turn('written');
  turn('out');
  px.part(0, 10, ASKED);
  turn('in');
  px.part(0, 10, ASKED * SHARE);
  turn('off');
  void held;
}

describe('the dim of a listed look inside a mark, in one bit of the stencil (R88)', () => {
  it('reads the share from the data: under 1, over 0', () => {
    expect(listedInMarkShare()).toBe(SHARE);
    expect(SHARE).toBeGreaterThan(0);
    expect(SHARE).toBeLessThan(1);
  }, TEST_MS);

  it('keeps the bit apart from the wash\'s count: no bit of the stencil is both', () => {
    expect(DIM_BIT & COUNT_BITS).toBe(0);
    expect(DIM_BIT).toBeGreaterThan(COUNT_BITS);
    // The wash's cap is counted in the bits left to it.
    expect(settingNumber('mark_overlap_wash_cap')).toBeLessThanOrEqual(COUNT_BITS);
  }, TEST_MS);

  it('lays a listed part once on every pixel: at the share where a mark lies, whole where none does, and the marks laid for the bit leave no colour', () => {
    const px = new Pixels(COUNT);
    picture(px, false, (mode) => { turnDim(px.gl, mode, false); });
    for (let at = 0; at < COUNT; at++) {
      const inMark = at >= 2 && at < 8;
      const under = at < 10;
      expect(px.laid[at]).toEqual(under ? [inMark ? ASKED * SHARE : ASKED] : []);
      expect(px.stencil[at]).toBe(inMark ? DIM_BIT : 0);
    }
    expect(px.testOn).toBe(false);
    expect(px.colourOn).toBe(true);
    // After the layer's last part the bit is gone: a mask laid later finds a stencil of 0.
    turnDim(px.gl, 'clear', false);
    expect(px.stencil.every((s) => s === 0)).toBe(true);
    // RED CONTROL: with no turn the part is laid twice on every pixel under it, and the marks leave colour.
    const plain = new Pixels(COUNT);
    picture(plain, false, () => undefined);
    expect(plain.laid[0]).toEqual([ASKED, ASKED * SHARE]);
    expect(plain.laid[4]!.length).toBe(4);
  }, TEST_MS);

  it('says after which turns PixiJS must lay its state again: those that leave the test off', () => {
    const px = new Pixels(COUNT);
    const told = DIM_MODES.map((mode) => turnDim(px.gl, mode, false));
    expect(DIM_MODES).toEqual(['write', 'written', 'out', 'in', 'off', 'clear']);
    expect(told).toEqual([false, true, false, false, true, true]);
    expect(() => turnDim(px.gl, 'no such turn' as DimMode, false)).toThrow(/no turn/);
  }, TEST_MS);

  it('leaves a stencil that a mask about the scene holds as it is, and the listed part whole', () => {
    const px = new Pixels(COUNT);
    // The mask's own: a number on every pixel, its test on.
    px.gl.enable(px.gl.STENCIL_TEST);
    px.gl.stencilFunc(px.gl.ALWAYS, 1, ALL);
    px.gl.stencilOp(px.gl.REPLACE, px.gl.REPLACE, px.gl.REPLACE);
    px.part(0, COUNT, 1);
    px.gl.stencilFunc(px.gl.EQUAL, 1, ALL);
    px.gl.stencilOp(px.gl.KEEP, px.gl.KEEP, px.gl.KEEP);
    for (const row of px.laid) row.length = 0;
    const told: boolean[] = [];
    picture(px, true, (mode) => { told.push(turnDim(px.gl, mode, true)); });
    told.push(turnDim(px.gl, 'clear', true));
    expect(told.every((t) => !t)).toBe(true);
    expect(px.stencil.every((s) => s === 1)).toBe(true);
    expect(px.testOn).toBe(true);
    expect(px.colourOn).toBe(true);
    for (let at = 0; at < COUNT; at++) expect(px.laid[at]).toEqual(at < 10 ? [ASKED] : []);
  }, TEST_MS);

  it('counts the washes beside the bit: a wash is capped by its count where the bit is set as where it is not', () => {
    const cap = settingNumber('mark_overlap_wash_cap');
    const px = new Pixels(COUNT);
    const gate = new WashGate();
    // The bit set on the pixels 0..6 by a picture's dim, left standing (the worst the wash can meet).
    turnDim(px.gl, 'write', false);
    px.part(0, 6, 1);
    turnDim(px.gl, 'written', false);
    // More washes than the cap over the pixels 3..9, each of a mark of its own.
    const washes = cap + 2;
    for (let mark = 1; mark <= washes; mark++) {
      gate.before(px.gl, mark, cap, mark === 1);
      px.part(3, 9, 1);
    }
    // The bit stands through the washes (the first wash of a picture clears the count alone).
    for (let at = 0; at < COUNT; at++) expect(px.stencil[at]! & DIM_BIT).toBe(at < 6 ? DIM_BIT : 0);
    gate.end(px.gl);
    for (let at = 0; at < COUNT; at++) expect(px.laid[at]!.length).toBe(at >= 3 && at < 9 ? cap : 0);
    // And the picture's end leaves a stencil of 0.
    expect(px.stencil.every((s) => s === 0)).toBe(true);
    // RED CONTROL: more were laid than the cap lets through.
    expect(washes).toBeGreaterThan(cap);
  }, TEST_MS);
});
