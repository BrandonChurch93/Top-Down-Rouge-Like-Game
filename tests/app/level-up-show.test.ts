// THE LEVEL UP MOMENT'S PAINT, LAID (kit/addenda/037, rule 17: "the effects painter: the rays, the sparks, the
// ring, the sweep, the pips' pulse"; the lead's mail of Dec 6, 2026, 12:16 PM MT: "a NEW file of yours in his
// folder, src/app/level-up-show.ts with tests/app/level-up-show.test.ts: one function told each frame ... that
// fills Containers given to it"; the apps builder's mail of 12:18 PM MT gives the frame's shape word for word).
// What is held here: which drawer of src/world/effects/levelup.ts fills which of the four Containers, from what
// of the frame, and that what is laid is the drawer's own list of lights, corner for corner. That the lights
// then stand on the glass as the list says needs a browser: the page's check is the dev page of
// src/world/effects (assets-src/fx-levelup/RECIPE.md). The stage is this test's own: no window of the game, no
// number of it.
import type { Container as PixiContainer, Mesh as PixiMesh } from 'pixi.js';
import { describe, expect, it, vi } from 'vitest';
import type { LevelUpShowFrame, LevelUpShowLayers } from '../../src/app/level-up-show';
import { wordsBox } from '../../src/app/hand-moment/stage';
import { settingNumbers, views } from '../../src/data/index';
import { LEVEL_UP_GLINT, LEVEL_UP_GOLD, LEVEL_UP_PALEST, levelUpPip, levelUpRays, levelUpRing, levelUpSparks, levelUpSweep, raysLight, sweepShare } from '../../src/world/effects/levelup';
import type { Lights } from '../../src/world/effects/levelup';

// PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/paint-clip.test.ts).
if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
const { Container, Mesh } = await import('pixi.js');
const { levelUpShow, levelUpShown, lightBytes, lightsArrays } = await import('../../src/app/level-up-show');
type Container = PixiContainer;
type Mesh = PixiMesh;

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const rect = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });
const layersOf = (): LevelUpShowLayers => ({ ring: new Container(), behindWords: new Container(), behindPip: new Container(), overWords: new Container() });
const SCALES = settingNumbers('level_up_heading_scales');
const BIGGEST = Math.max(...SCALES);
const STRIKE = SCALES.indexOf(BIGGEST) / (SCALES.length - 1);
const [ON, ...CALM] = views.hitFlashMostPerS.order;

// A stage of the test's own: a window, the knight's picture, the words on their way down, a pip.
const WINDOW = { width: 1600, height: 900 };
const KNIGHT = rect(740, 400, 120, 160);
const REST = rect(500, 150, 600, 100);
const DROP = 90;
const PIP = rect(1000, 700, 16, 16);
type Parts = LevelUpShowFrame['moment']['parts'];
const PARTS = { ring: 0.4, sparks: { share: 0.3, most: 24 }, rays: 'turning', raysTurn: 0.2, pipBreath: 0.35 } satisfies Parts;
const NO_PARTS: Parts = { ring: null, sparks: null, rays: null, raysTurn: null, pipBreath: null };
/** The words `fall` of their way down, as the stage draws them: their box at rest grown and lifted (src/app/hand-moment/stage.ts). */
function drawn(fall: number, scale: number): ReturnType<typeof rect> {
  const b = wordsBox({ x: REST.x, y: REST.y, w: REST.width, h: REST.height }, DROP, { light: 1, fall, scale });
  return rect(b.x, b.y, b.w, b.h);
}
function frame(over: Partial<LevelUpShowFrame> & { parts?: Partial<Parts>; fall?: number; scale?: number; light?: number; anchor?: boolean } = {}): LevelUpShowFrame {
  const fall = over.fall ?? 0.75, scale = over.scale ?? 1.04, light = over.light ?? 1;
  const base: LevelUpShowFrame = {
    window: WINDOW,
    knight: KNIGHT,
    words: { box: drawn(fall, scale), light, ...(over.anchor ? { rest: REST, drop: DROP } : {}) },
    pip: PIP,
    flashing: ON!,
    reduceMotion: false,
    moment: { parts: { ...PARTS, ...over.parts }, stage: { words: { light, fall, scale } } },
  };
  const { parts: _p, fall: _f, scale: _s, light: _l, anchor: _a, ...rest } = over;
  return { ...base, ...rest };
}
const wordsPlace = (r: ReturnType<typeof rect>) => ({ x: r.x, y: r.y, w: r.width, h: r.height });
/** The words' box at their size at rest, about the middle of the box as drawn. */
function atRestSize(r: ReturnType<typeof rect>, scale: number) {
  const w = r.width / scale, h = r.height / scale;
  return { x: r.x + r.width / 2 - w / 2, y: r.y + r.height / 2 - h / 2, w, h };
}
function same(got: Lights | null, want: Lights | null): void {
  if (want === null || want.indices.length === 0) { expect(got).toBeNull(); return; }
  expect(got).not.toBeNull();
  expect(got!.positions).toEqual(want.positions);
  expect(got!.strength).toEqual(want.strength);
  expect(got!.pale).toEqual(want.pale);
  expect(got!.indices).toEqual(want.indices);
}
const meshes = (c: Container): Mesh[] => c.children.filter((x): x is Mesh => x instanceof Mesh);
const lit = (c: Container): Mesh[] => meshes(c).filter((m) => m.visible);

describe('the picture the lights are drawn with', () => {
  it('is four dots: no light and the whole light, of the kit\'s gold and of the palest the paint goes, each colour times its light', () => {
    const ch = (c: number): number[] => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
    expect([...lightBytes()]).toEqual([0, 0, 0, 0, ...ch(LEVEL_UP_GOLD), 255, 0, 0, 0, 0, ...ch(LEVEL_UP_PALEST), 255]);
    // the sweep's own picture: the same gold, and the glint where the others have the palest
    expect([...lightBytes('glint')]).toEqual([0, 0, 0, 0, ...ch(LEVEL_UP_GOLD), 255, 0, 0, 0, 0, ...ch(LEVEL_UP_GLINT), 255]);
  });
  it('gives a corner its place in that picture: its strength across from dot\'s middle to dot\'s middle, how pale it is down', () => {
    const l: Lights = { positions: [10, 20, 30, 40, 50, 60], strength: [0, 1, 0.5], pale: [0, 1, 0.25], indices: [0, 1, 2] };
    const a = lightsArrays(l);
    expect([...a.positions]).toEqual(l.positions);
    expect([...a.uvs]).toEqual([0.25, 0.25, 0.75, 0.75, 0.5, 0.375]);
    expect([...a.indices]).toEqual([0, 1, 2]);
    expect(a.positions).toBeInstanceOf(Float32Array);
    expect(a.uvs).toBeInstanceOf(Float32Array);
  });
});

describe('the Level Up moment\'s paint, laid in the four Containers', () => {
  it('lays nothing where no frame is told, and takes away what it laid', () => {
    const layers = layersOf();
    levelUpShow(layers, null);
    for (const c of Object.values(layers)) expect(lit(c)).toHaveLength(0);
    levelUpShow(layers, frame());
    expect(lit(layers.ring).length + lit(layers.behindWords).length + lit(layers.behindPip).length).toBeGreaterThan(0);
    levelUpShow(layers, null);
    for (const c of Object.values(layers)) expect(lit(c)).toHaveLength(0);
    expect(levelUpShown(layers)).toEqual({ ring: null, rays: null, sparks: null, pip: null, sweep: null });
  });
  it('lays nothing where the schedule says no part and the words are not drawn', () => {
    const layers = layersOf();
    levelUpShow(layers, { ...frame({ parts: NO_PARTS }), words: null, moment: { parts: NO_PARTS, stage: { words: null } } });
    expect(levelUpShown(layers)).toEqual({ ring: null, rays: null, sparks: null, pip: null, sweep: null });
  });
  it('THE RING, over the field: about the middle of the knight\'s picture, clear of the circle that holds his picture, by the window\'s shorter side', () => {
    const layers = layersOf();
    const f = frame();
    levelUpShow(layers, f);
    const place = { x: KNIGHT.x + KNIGHT.width / 2, y: KNIGHT.y + KNIGHT.height / 2, clear: Math.hypot(KNIGHT.width, KNIGHT.height) / 2, short: WINDOW.height };
    same(levelUpShown(layers).ring, levelUpRing(PARTS.ring, place, 'on'));
    expect(lit(layers.ring)).toHaveLength(1);
    // no picture of the knight: no ring (it has nowhere to run from)
    levelUpShow(layers, { ...f, knight: null });
    expect(levelUpShown(layers).ring).toBeNull();
  });
  it('THE RAYS, behind the words: about the words as drawn, at their size at rest, in the light of the words opened by their fall', () => {
    const layers = layersOf();
    const f = frame({ fall: 0.6, scale: 1.07, light: 0.8 });
    levelUpShow(layers, f);
    same(levelUpShown(layers).rays, levelUpRays('turning', PARTS.raysTurn, raysLight({ light: 0.8, fall: 0.6 }), atRestSize(f.words!.box, 1.07)));
    // Reduce Motion: the schedule's own word, still; they wear the light of the words and are never lit before them
    const calm = frame({ fall: 1, scale: 1, light: 0.3, reduceMotion: true, parts: { ...NO_PARTS, rays: 'still' } });
    levelUpShow(layers, calm);
    same(levelUpShown(layers).rays, levelUpRays('still', null, raysLight({ light: 0.3, fall: 1 }), atRestSize(calm.words!.box, 1)));
    levelUpShow(layers, frame({ fall: 1, scale: 1, light: 0, reduceMotion: true, parts: { ...NO_PARTS, rays: 'still' } }));
    expect(levelUpShown(layers).rays).toBeNull();
  });
  it('THE SPARKS, behind the words and over the rays: struck from the words where they stood at the strike, and they do not ride down with the words', () => {
    const struck = drawn(STRIKE, BIGGEST);
    // told the words' rest and their drop: the box at the strike, the same on every frame of their life
    const told = layersOf();
    for (const [share, fall] of [[0, STRIKE], [0.4, 0.8], [0.9, 1]] as const) {
      levelUpShow(told, frame({ anchor: true, fall, scale: 1.02, parts: { sparks: { share, most: 24 } } }));
      same(levelUpShown(told).sparks, levelUpSparks({ share, most: 24 }, wordsPlace(struck), 'on'));
    }
    // not told: the box as drawn on the first frame the sparks stand, kept while they live
    const kept = layersOf();
    levelUpShow(kept, frame({ fall: STRIKE, scale: BIGGEST, parts: { sparks: { share: 0, most: 24 } } }));
    levelUpShow(kept, frame({ fall: 0.9, scale: 1.01, parts: { sparks: { share: 0.5, most: 24 } } }));
    same(levelUpShown(kept).sparks, levelUpSparks({ share: 0.5, most: 24 }, wordsPlace(struck), 'on'));
    // and forgotten when they end: the next hand's sparks are struck where its words stand
    levelUpShow(kept, frame({ fall: 1, scale: 1, parts: { sparks: null } }));
    const later = frame({ fall: 0.7, scale: 1.05, parts: { sparks: { share: 0.2, most: 24 } } });
    levelUpShow(kept, later);
    same(levelUpShown(kept).sparks, levelUpSparks({ share: 0.2, most: 24 }, wordsPlace(later.words!.box), 'on'));
    // the order behind the words: the rays under the sparks
    const order = meshes(kept.behindWords).map((m) => m.label);
    expect(order.indexOf('rays')).toBeLessThan(order.indexOf('sparks'));
  });
  it('THE SWEEP, over the words: over the words as drawn, between the strike and their rest; none under Reduce Motion', () => {
    const layers = layersOf();
    const f = frame({ fall: 0.8, scale: 1.03, light: 0.9 });
    levelUpShow(layers, f);
    const share = sweepShare(0.8, SCALES);
    expect(share).not.toBeNull();
    same(levelUpShown(layers).sweep, levelUpSweep(share, 0.9, wordsPlace(f.words!.box), 'on'));
    expect(lit(layers.overWords)).toHaveLength(1);
    // before the strike and at rest: none
    levelUpShow(layers, frame({ fall: STRIKE / 2, scale: 0.9 }));
    expect(levelUpShown(layers).sweep).toBeNull();
    levelUpShow(layers, frame({ fall: 1, scale: 1 }));
    expect(levelUpShown(layers).sweep).toBeNull();
    // Reduce Motion: nothing sweeps, whatever the fall says
    levelUpShow(layers, frame({ fall: 0.8, scale: 1.03, reduceMotion: true }));
    expect(levelUpShown(layers).sweep).toBeNull();
  });
  it('THE NEWEST PIP\'S HALO, behind the pip: about its middle, by its breadth', () => {
    const layers = layersOf();
    levelUpShow(layers, frame());
    const place = { x: PIP.x + PIP.width / 2, y: PIP.y + PIP.height / 2, size: PIP.width };
    same(levelUpShown(layers).pip, levelUpPip(PARTS.pipBreath, place, 'on'));
    levelUpShow(layers, { ...frame(), pip: null });
    expect(levelUpShown(layers).pip).toBeNull();
    levelUpShow(layers, frame({ parts: { pipBreath: null } }));
    expect(levelUpShown(layers).pip).toBeNull();
  });
  // The apps builder, Dec 6, 2026, 12:43 PM MT: "YES to your pick: `pips?: readonly Rect[]` (every card's newest pip, in visible
  // order), all in the one Container behind the pips; `pip` stays as the first of them, so a reader of one is not broken."
  it('EVERY CARD\'S NEWEST PIP: where `pips` is told, each has its halo, in the one mesh, in the order told; `pip` alone where it is not', () => {
    const layers = layersOf();
    const boxes = [PIP, rect(600, 700, 16, 16), rect(200, 704, 20, 20)];
    levelUpShow(layers, { ...frame(), pips: boxes });
    const each = boxes.map((b) => levelUpPip(PARTS.pipBreath, { x: b.x + b.width / 2, y: b.y + b.height / 2, size: b.width }, 'on')!);
    const got = levelUpShown(layers).pip!;
    expect(got.positions).toEqual(each.flatMap((l) => l.positions));
    expect(got.strength).toEqual(each.flatMap((l) => l.strength));
    expect(got.pale).toEqual(each.flatMap((l) => l.pale));
    let before = 0;
    const indices: number[] = [];
    for (const l of each) { indices.push(...l.indices.map((v) => v + before)); before += l.strength.length; }
    expect(got.indices).toEqual(indices);
    expect(meshes(layers.behindPip)).toHaveLength(1);
    // none told: the one `pip`; an empty list: none
    levelUpShow(layers, frame());
    same(levelUpShown(layers).pip, each[0]!);
    levelUpShow(layers, { ...frame(), pips: [] });
    expect(levelUpShown(layers).pip).toBeNull();
  });
  // The apps builder, the same mail: "NOT YET in my seam: `raysTurn` and `pipBreath` ... Until then your structural read finds them
  // absent: treat absent as null."
  it('a frame of a seam that does not carry the two shares that go round: absent is null (the rays stand as they are dealt, no halo)', () => {
    const layers = layersOf();
    const { raysTurn: _t, pipBreath: _b, ...older } = PARTS;
    const f = frame();
    levelUpShow(layers, { ...f, moment: { ...f.moment, parts: older } });
    const got = levelUpShown(layers);
    expect(got.pip).toBeNull();
    const stage = f.moment.stage.words!;
    same(got.rays, levelUpRays('turning', null, raysLight({ light: f.words!.light, fall: stage.fall }), atRestSize(f.words!.box, stage.scale)));
    for (const v of got.rays!.positions) expect(Number.isFinite(v)).toBe(true);
  });
  it('FLASHING reduced or off (rule 14): every part takes its calm form; the sweep is a steady highlight; a word that is not the setting\'s throws', () => {
    expect(ON).toBe('on');
    expect(CALM.length).toBeGreaterThan(0);
    for (const word of CALM) {
      const layers = layersOf();
      const f = frame({ flashing: word, fall: 1, scale: 1, light: 1 });
      levelUpShow(layers, f);
      const got = levelUpShown(layers);
      const ring = { x: KNIGHT.x + KNIGHT.width / 2, y: KNIGHT.y + KNIGHT.height / 2, clear: Math.hypot(KNIGHT.width, KNIGHT.height) / 2, short: WINDOW.height };
      same(got.ring, levelUpRing(PARTS.ring, ring, word));
      same(got.sparks, levelUpSparks(PARTS.sparks, wordsPlace(f.words!.box), word));
      same(got.pip, levelUpPip(PARTS.pipBreath, { x: PIP.x + PIP.width / 2, y: PIP.y + PIP.height / 2, size: PIP.width }, word));
      same(got.sweep, levelUpSweep(null, 1, wordsPlace(f.words!.box), word));
      expect(got.sweep).not.toBeNull();
    }
    expect(() => levelUpShow(layersOf(), frame({ flashing: 'bright' }))).toThrow(/bright/);
  });
  it('keeps one mesh a part for the life of the Containers, each drawn as light that only lightens (added; the sparks the lighter of the two), and what the mesh holds is the list', () => {
    const layers = layersOf();
    levelUpShow(layers, frame());
    const first = Object.values(layers).flatMap(meshes);
    expect(first.map((m) => m.label).sort()).toEqual(['pip', 'rays', 'ring', 'sparks', 'sweep']);
    // the sparks alone are not added: where they cross each other the picture takes the lighter, never the sum ("nothing brighter than the words LEVEL UP")
    for (const m of first) expect(m.blendMode).toBe(m.label === 'sparks' ? 'max' : 'add');
    // the sweep alone is drawn with the glint's picture; the four others share the one picture of the paint
    const pictureOf = (label: string) => first.find((m) => m.label === label)!.texture;
    for (const label of ['rays', 'sparks', 'pip']) expect(pictureOf(label)).toBe(pictureOf('ring'));
    expect(pictureOf('sweep')).not.toBe(pictureOf('ring'));
    for (let i = 0; i < 5; i++) levelUpShow(layers, frame({ fall: 0.5 + i / 10, parts: { ring: i / 5 } }));
    levelUpShow(layers, null);
    levelUpShow(layers, frame());
    const again = Object.values(layers).flatMap(meshes);
    expect(again).toHaveLength(first.length);
    again.forEach((m, i) => expect(m).toBe(first[i]));
    const ring = meshes(layers.ring)[0]!;
    const want = lightsArrays(levelUpShown(layers).ring!);
    expect([...ring.geometry.positions]).toEqual([...want.positions]);
    expect([...ring.geometry.uvs]).toEqual([...want.uvs]);
    expect([...ring.geometry.indices]).toEqual([...want.indices]);
    // the Containers are the layer's: nothing of them is moved, scaled or masked here
    for (const c of Object.values(layers)) { expect(c.position.x).toBe(0); expect(c.scale.x).toBe(1); expect(c.mask ?? null).toBeNull(); }
  });
});
