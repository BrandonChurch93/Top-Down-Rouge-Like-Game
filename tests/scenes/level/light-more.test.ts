// THE LIGHT A WEAPON ADDS TO THE THINGS NEAR IT, AND THE PLAYER'S THREE WORDS TOLD TO THE LIGHT (R2's one
// line more: the lead's ruling of Dec 10, 2026, 5:52 PM MT; kit/03-METHOD.md l.152: "one light pass over it
// in which the player's weapons light the ground and the bodies near them"; the form agreed with the light's
// owner, 5:53 and 5:55 PM MT; src/contracts/level-scene.ts, LevelLight.more and LevelLight.setWords).
// A tint can only darken, so that light is ADDED: the scene asks `more` once an item right after `at`, and
// where the answer is not 0 it lays each picture of the item once more, right over that picture, added, in
// the picture's own colour times the answer, at its own strength. A picture that is itself laid added is
// not laid again, nor is a flat shape of a stand-in. Not asked in the views albedo, marks, edges; in the
// view light, where every item the light reaches is laid as flat shapes in its tint alone, each shape is
// laid in the tint and the answer together: their sum, each channel held at full.
// The painter, the frame, the colours and the words are the test's own; no number of the game is typed.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Container, Sprite, Texture } from 'pixi.js';
import type { LevelLight, SceneDiagnostic } from '../../../src/contracts/level-scene';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLASHING, LIGHT_CLASS, riderRadius } from '../../../src/scenes/level/kinds';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Solid, State } from '../../../src/sim/contract/index';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, asAsked, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

/** The machine's time for a test that draws the view. No number of the game. */
const TEST_MS = 60_000;
const FRAME = 'test/light-more';
const WHITE = 0xffffff;
const FULL = 255;
/** The test's own sheet, and its picture: so many of the solid's radius wide and high. */
const SHEET = { w: 64, h: 64 };
const WIDE = 6;
const HIGH = 8;
/** The test's painter lays three pictures: one under, one over it and smaller, each in a colour and a strength of its own, and a glow laid added. */
const UNDER = { colour: 0x8090a0, alpha: 3 / 4, share: 1 };
const OVER = { colour: 0xf0c020, alpha: 1, share: 1 / 2 };
const GLOW = { colour: 0xffeecc, alpha: 1 / 2, share: 1 / 4 };
/** The test's lights: what `at` answers and what `more` answers, neither white nor nought. */
const TINT = 0xc0b0a0;
const MORE = 0x403020;
/** The test's words. */
const QUALITY = 'a-test-quality';
const BRIGHT = 37;

/** One colour and another together, channel by channel, held at full, as an added laying over a flat one gives. */
const plus = (a: number, b: number): number => [16, 8, 0].reduce((out, shift) => out | (Math.min(FULL, ((a >>> shift) & FULL) + ((b >>> shift) & FULL)) << shift), 0);
/** One colour times another, channel by channel, as a tint multiplies. */
const times = (a: number, b: number): number => [16, 8, 0].reduce((out, shift) => out | (Math.round((((a >>> shift) & FULL) * ((b >>> shift) & FULL)) / FULL) << shift), 0);

const painter: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  for (const p of [UNDER, OVER]) sink.picture(FRAME, item.x, item.y, WIDE * item.size * p.share, HIGH * item.size * p.share, 0, p.colour, p.alpha);
  sink.picture(FRAME, item.x, item.y, WIDE * item.size * GLOW.share, HIGH * item.size * GLOW.share, 0, GLOW.colour, GLOW.alpha, undefined, undefined, true);
};

let frameTexture: Texture;
beforeEach(() => {
  register('solid', 'small', ANY, painter);
  const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
  frameTexture = new pixi.Texture({ source });
  viewModule.setFrameSource((name) => (name === FRAME ? frameTexture : null));
});
afterEach(() => {
  unregister('solid', 'small', ANY);
  viewModule.setFrameSource(null);
});

type Words = Parameters<NonNullable<LevelLight['setWords']>>[0];
type Call = { word: 'at' | 'more'; x: number; y: number; kind: string } | { word: 'words'; words: Words };
interface Lamp { light: LevelLight; calls: Call[] }
/** A light of the test: it keeps its calls; `more` (null: the light has no such line) and `words` (false: nor that one) as asked. */
function lamp(at: (kind: string) => number, more: ((kind: string) => number) | null, words = true): Lamp {
  const calls: Call[] = [];
  const light: LevelLight = {
    node: new pixi.Container(),
    nodeBefore: new pixi.Container(),
    begin: () => {},
    at: (x, y, kind) => { calls.push({ word: 'at', x, y, kind }); return at(kind); },
    setShown: () => {},
  };
  if (more) light.more = (x, y, kind) => { calls.push({ word: 'more', x, y, kind }); return more(kind); };
  if (words) light.setWords = (w) => { calls.push({ word: 'words', words: { ...w } }); };
  return { light, calls };
}

type Scene = InstanceType<ViewModule['LevelView']>;
interface Bed { state: State; scene: Scene }
/** The demo's field with one small solid laid by the test's painter, no enemy and no mark; the knight clear of the solid, so it stands whole. */
function bed(): Bed {
  const window = PHASE_1_WINDOWS[0];
  const state = demoScene(aspectOf(window)).state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  const r = settingNumber('prop_small_radius_L');
  const solid: Solid = { id: 1, class: 'small', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, r) };
  state.field.solids = [solid];
  state.rider.pos = { x: solid.shape.x, y: solid.shape.y + solid.shape.r + riderRadius() * (HIGH + 2) };
  state.rider.prev = { ...state.rider.pos };
  const px = windowPx(window);
  const scene = new viewModule.LevelView();
  scene.resize(px.width, px.height);
  scene.tick(state, []);
  return { state, scene };
}

/** The picture drawn anew: every part shown, as asked, the light's node left out. */
function drawn(b: Bed, light: LevelLight | null): Container[] {
  b.scene.draw(b.state, 1);
  const world = b.scene.root.children[0] as Container;
  return asAsked(world.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN && c !== light?.node);
}
const isOurs = (c: Container): c is Sprite => c instanceof pixi.Sprite && (c as Sprite).texture.source === frameTexture.source;
const facts = (c: Container): unknown[] => [c.position.x, c.position.y, c.scale.x, c.scale.y, c.rotation, c.alpha, c.tint, c.blendMode];
/** A picture's place, size, turn, strength, anchor and texture: all of it but its colour and its blend. */
const laidAs = (s: Sprite): unknown[] => [s.position.x, s.position.y, s.scale.x, s.scale.y, s.rotation, s.alpha, s.anchor.x, s.anchor.y, s.texture];

describe('the light a weapon adds to the things near it (R2, one line more)', () => {
  it('asks more once an item right after at, with the same three words, and never for the ground or an item after the light', () => {
    const b = bed();
    const l = lamp(() => TINT, () => 0);
    b.scene.setLight(l.light);
    l.calls.length = 0;
    drawn(b, l.light);
    const asks = l.calls.filter((c): c is Extract<Call, { word: 'at' | 'more' }> => c.word !== 'words');
    const ats = asks.filter((c) => c.word === 'at');
    const mores = asks.filter((c) => c.word === 'more');
    expect(ats.length).toBeGreaterThan(1);
    expect(mores.length).toBe(ats.length);
    asks.forEach((c, i) => {
      expect(c.word, `call ${i}`).toBe(i % 2 === 0 ? 'at' : 'more');
      if (c.word === 'more') expect([c.x, c.y, c.kind], `call ${i}`).toEqual([asks[i - 1]!.x, asks[i - 1]!.y, asks[i - 1]!.kind]);
    });
    for (const c of mores) {
      expect(c.kind).not.toBe('ground');
      expect((LIGHT_CLASS as Record<string, string>)[c.kind], c.kind).not.toBe('after');
    }
    expect(mores.some((c) => c.kind === 'solid')).toBe(true);
    expect(mores.some((c) => c.kind === 'rider')).toBe(true);
    b.scene.destroy();
  }, TEST_MS);

  it('moves no part where more answers nought: the picture is as with a light that has neither line (and that picture is held whole by light-layers.test.ts, whose lights have neither)', () => {
    const a = bed();
    const b = bed();
    const without = lamp(() => TINT, null, false);
    const nought = lamp(() => TINT, () => 0);
    a.scene.setLight(without.light);
    b.scene.setLight(nought.light);
    const plain = drawn(a, without.light);
    const got = drawn(b, nought.light);
    expect(plain.filter(isOurs).length).toBe(3);
    expect(got.length).toBe(plain.length);
    got.forEach((c, i) => expect(facts(c), `part ${i}`).toEqual(facts(plain[i]!)));
    a.scene.destroy();
    b.scene.destroy();
  }, TEST_MS);

  it('lays each picture of a lit item once more right over itself, added, in its own colour times the answer, at its own strength; a picture laid added is not laid again', () => {
    const b = bed();
    const l = lamp(() => TINT, (kind) => (kind === 'solid' ? MORE : 0));
    b.scene.setLight(l.light);
    const all = drawn(b, l.light);
    const ours = all.filter(isOurs);
    expect(ours.length).toBe(5);
    [UNDER, OVER].forEach((p, i) => {
      const own = ours[2 * i]!;
      const added = ours[2 * i + 1]!;
      expect(own.blendMode, `picture ${i}`).toBe('normal');
      expect(own.tint, `picture ${i}`).toBe(times(p.colour, TINT));
      expect(own.alpha, `picture ${i}`).toBe(p.alpha);
      expect(added.blendMode, `picture ${i}, added`).toBe('add');
      expect(added.tint, `picture ${i}, added`).toBe(times(p.colour, MORE));
      expect(laidAs(added), `picture ${i}, added`).toEqual(laidAs(own));
      expect(all.indexOf(added), `picture ${i}, added`).toBe(all.indexOf(own) + 1);
    });
    // The glow is the painter's own added picture: once, in its own colour times the tint.
    const glow = ours[4]!;
    expect(glow.blendMode).toBe('add');
    expect(glow.tint).toBe(times(GLOW.colour, TINT));
    expect(glow.alpha).toBe(GLOW.alpha);
    // A second picture is the same: nothing is left over from the first.
    const again = drawn(b, l.light);
    expect(again.length).toBe(all.length);
    again.forEach((c, i) => expect(facts(c), `part ${i}`).toEqual(facts(all[i]!)));
    b.scene.destroy();
  }, TEST_MS);

  it('lays no flat shape of a stand-in again: with more for the knight alone, who has no painter here, the picture is as with nought', () => {
    const a = bed();
    const b = bed();
    const nought = lamp(() => TINT, () => 0);
    const knight = lamp(() => TINT, (kind) => (kind === 'rider' ? MORE : 0));
    a.scene.setLight(nought.light);
    b.scene.setLight(knight.light);
    const plain = drawn(a, nought.light);
    const got = drawn(b, knight.light);
    expect(knight.calls.some((c) => c.word === 'more' && c.kind === 'rider')).toBe(true);
    expect(got.length).toBe(plain.length);
    got.forEach((c, i) => expect(facts(c), `part ${i}`).toEqual(facts(plain[i]!)));
    a.scene.destroy();
    b.scene.destroy();
  }, TEST_MS);

  it('in the view light lays each shape of a lit item in the tint and the answer together; in albedo, marks and edges asks no more and adds nothing', () => {
    const a = bed();
    const b = bed();
    const nought = lamp(() => TINT, () => 0);
    const l = lamp(() => TINT, () => MORE);
    a.scene.setLight(nought.light);
    b.scene.setLight(l.light);
    a.scene.setDiagnostic('light');
    b.scene.setDiagnostic('light');
    const plain = drawn(a, nought.light);
    const lit = drawn(b, l.light);
    expect(lit.length).toBe(plain.length);
    expect(plain.some((c) => c.tint === TINT)).toBe(true);
    expect(plus(TINT, MORE)).not.toBe(TINT);
    lit.forEach((c, i) => {
      const before = plain[i]!;
      expect(c.blendMode, `part ${i}`).toBe(before.blendMode);
      expect(c.tint, `part ${i}`).toBe(before.tint === TINT ? plus(TINT, MORE) : before.tint);
    });
    a.scene.destroy();
    b.scene.setDiagnostic('none');
    expect(drawn(b, l.light).filter(isOurs).length).toBe(5);
    for (const view of ['albedo', 'marks', 'edges'] as const satisfies readonly SceneDiagnostic[]) {
      b.scene.setDiagnostic(view);
      l.calls.length = 0;
      const got = drawn(b, l.light).filter(isOurs);
      expect(l.calls.filter((c) => c.word === 'more').length, view).toBe(0);
      expect(got.length, view).toBe(view === 'albedo' ? 3 : 0);
    }
    // RED CONTROL: back in the game's own view it is asked and added again.
    b.scene.setDiagnostic('none');
    l.calls.length = 0;
    expect(drawn(b, l.light).filter(isOurs).length).toBe(5);
    expect(l.calls.some((c) => c.word === 'more')).toBe(true);
    b.scene.destroy();
  }, TEST_MS);
});

describe('the player\'s three words told to the light (LevelLight.setWords)', () => {
  const told = (l: Lamp): Words[] => l.calls.filter((c): c is Extract<Call, { word: 'words' }> => c.word === 'words').map((c) => c.words);

  it('tells each word where the scene is told it, that key alone, and null where it is taken back', () => {
    const b = bed();
    const l = lamp(() => WHITE, null);
    b.scene.setLight(l.light);
    l.calls.length = 0;
    b.scene.setQuality(QUALITY);
    b.scene.setBrightness(BRIGHT);
    b.scene.setFlashing(FLASHING.reduced);
    b.scene.setQuality(null);
    b.scene.setBrightness(null);
    b.scene.setFlashing(null);
    expect(told(l)).toEqual([{ quality: QUALITY }, { brightnessPct: BRIGHT }, { flashing: FLASHING.reduced }, { quality: null }, { brightnessPct: null }, { flashing: null }]);
    b.scene.destroy();
  }, TEST_MS);

  it('tells a light all three as they stand when the scene takes it: null for a word never said', () => {
    const b = bed();
    const first = lamp(() => WHITE, null);
    b.scene.setLight(first.light);
    expect(told(first)).toEqual([{ brightnessPct: null, flashing: null, quality: null }]);
    b.scene.setQuality(QUALITY);
    b.scene.setBrightness(BRIGHT);
    b.scene.setFlashing(FLASHING.off);
    const second = lamp(() => WHITE, null);
    b.scene.setLight(second.light);
    expect(told(second)).toEqual([{ brightnessPct: BRIGHT, flashing: FLASHING.off, quality: QUALITY }]);
    b.scene.destroy();
  }, TEST_MS);

  it('is not asked of a light that has no such line', () => {
    const b = bed();
    const l = lamp(() => WHITE, null, false);
    expect(() => {
      b.scene.setLight(l.light);
      b.scene.setQuality(QUALITY);
      b.scene.setBrightness(BRIGHT);
      b.scene.setFlashing(FLASHING.reduced);
    }).not.toThrow();
    expect(l.calls.length).toBe(0);
    b.scene.destroy();
  }, TEST_MS);
});
