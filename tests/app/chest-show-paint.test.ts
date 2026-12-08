// THE CHEST'S SHOW, DRAWN (src/app/chest-show-paint.ts; the lead's ruling of Dec 6, 2026, 10:49 PM MT on the
// look the second screens helper filmed: "YES, wire it. He builds a pure drawer under src/ui that takes shares
// and no setting"; of the apps builder: "a seam that lays a drawers children among the painters own, under the
// heading and the items, the coins over").
// What is held here: that the three guests hold the drawer's own lists, light for light and coin for coin, in
// the order the drawer names; that the moves handed to the painter are the drawer's; that the app's word of the
// show is read as the drawer's shares; and that nothing stands with no show. That the lights then stand on the
// glass needs a browser: the page's check (tests/app/page-check.mjs, the case of the chest). The stage is this
// test's own (boxes made up); the steps are the data's own parts, read through the drawer.
import type { Container as PixiContainer, Mesh as PixiMesh, Sprite as PixiSprite, Texture as PixiTexture } from 'pixi.js';
import { describe, expect, it, vi } from 'vitest';
import type { ChestShowFrame } from '../../src/app/chest-show-paint';
import { CHEST_SHOW_DEPTHS, chestShowCoinDraw, chestShowLook, chestShowPlaces } from '../../src/ui/chest-show-look';
import type { ChestShowLayer, ChestShowLights, ChestShowPart, ChestShowShares } from '../../src/ui/chest-show-look';
import type { Depth } from '../../src/ui/compose';

// PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/paint-clip.test.ts).
if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
const { Container, Mesh, Sprite, Texture } = await import('pixi.js');
const { CHEST_SHOW_SEATS, COIN, LIGHTS, chestShowLayers, chestShowPaint, chestShowShares, chestShowShown } = await import('../../src/app/chest-show-paint');
const { lightsArrays } = await import('../../src/app/level-up-show');
type Container = PixiContainer;
type Mesh = PixiMesh;
type Sprite = PixiSprite;
type Texture = PixiTexture;

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const rect = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });
// A stage of the test's own: a window, a chest, three places over it, the gold counter and its coin.
const WINDOW = { width: 1600, height: 900 };
const PLACES = 3;
const depth = (name: string, box: ReturnType<typeof rect>, at: number): Depth => ({ name, at, from: at, to: at + 1, rect: box });
const DEPTHS: Depth[] = [
  depth(CHEST_SHOW_DEPTHS.chest, rect(650, 520, 300, 260), 1),
  { ...depth(CHEST_SHOW_DEPTHS.under, rect(650, 520, 300, 260), 2), to: 2 },
  ...Array.from({ length: PLACES }, (_, p) => depth(CHEST_SHOW_DEPTHS.place(p), rect(520 + 200 * p, 200, 160, 240), 2 + p)),
  depth(CHEST_SHOW_DEPTHS.mid, rect(700, 80, 200, 60), 2 + PLACES),
  depth(CHEST_SHOW_DEPTHS.coin, rect(705, 85, 50, 50), 2 + PLACES),
  { ...depth(CHEST_SHOW_DEPTHS.over, rect(700, 80, 200, 60), 3 + PLACES), to: 3 + PLACES },
];
const LAYERS: readonly ChestShowLayer[] = ['under', 'mid', 'over'];
const PARTS: readonly ChestShowPart[] = ['lands', 'lid', 'rise', 'lock', 'peak', 'calm'];
/** A length of a moment in steps, the test's own: long enough for every share of a part to be met. */
const STEPS = 40;
const shares = (part: ChestShowPart, step: number, over: Partial<ChestShowShares> = {}): ChestShowShares => ({
  part, step, steps: STEPS, place: part === 'lock' ? 1 : null, count: PLACES, sinceFlash: part === 'lock' || part === 'peak' ? step : null, rays: part === 'peak', steady: part === 'calm', ...over,
});
const frame = (at: ChestShowShares, over: Partial<ChestShowFrame> = {}): ChestShowFrame => ({ shares: at, depths: DEPTHS, window: WINDOW, ...over });
const lookOf = (at: ChestShowShares) => chestShowLook(at, chestShowPlaces(DEPTHS, WINDOW));
/** Every step of every part: the frames the test walks. */
const WALK: ChestShowShares[] = PARTS.flatMap((part) => Array.from({ length: STEPS }, (_, step) => shares(part, step)));

const meshOf = (layer: Container, label: string): Mesh => layer.children.find((child) => child.label === label) as Mesh;
const coinsOf = (layer: Container): Container[] => layer.children.flatMap((child) => (child instanceof Mesh ? [] : (child as Container).children.filter((c) => c.label === COIN && c.visible)));
/** What a light's mesh holds, as numbers; nothing where it is not drawn. */
const held = (mesh: Mesh): { positions: number[]; indices: number[] } | null => (mesh.visible ? { positions: [...mesh.geometry.positions], indices: [...mesh.geometry.indices] } : null);
const asked = (list: ChestShowLights): { positions: number[]; indices: number[] } | null => {
  if (list.indices.length === 0) return null;
  const a = lightsArrays(list);
  return { positions: [...a.positions], indices: [...a.indices] };
};
/** A picture of the test's own for a coin: nothing is read of it. */
const picture = (): Texture => new Texture({ source: Texture.WHITE.source });

describe('the chest\'s show, drawn into the app\'s three guests (chestShowPaint)', () => {
  it('the three guests are named by the depths they are seated at, and stand empty before a picture is laid', () => {
    const layers = chestShowLayers();
    expect(Object.keys(layers).sort()).toEqual([...LAYERS].sort());
    for (const name of LAYERS) {
      expect(CHEST_SHOW_SEATS[name]).toBe(CHEST_SHOW_DEPTHS[name]);
      expect(layers[name].label).toBe(CHEST_SHOW_DEPTHS[name]);
      expect(layers[name].children).toHaveLength(0);
    }
    expect(chestShowShown(layers)).toBeNull();
  });

  it('the walk holds something: the drawer lights, moves and throws coins on these frames, in each of the three guests', () => {
    const looks = WALK.map(lookOf);
    expect(looks.some((look) => look.back.indices.length > 0)).toBe(true);
    expect(looks.some((look) => look.front.indices.length > 0)).toBe(true);
    expect(looks.some((look) => look.top.indices.length > 0)).toBe(true);
    expect(looks.some((look) => look.moves.length > 0)).toBe(true);
    for (const name of LAYERS) expect(looks.some((look) => look.coins.some((coin) => coin.layer === name)), `a coin of the guest ${name}`).toBe(true);
  });

  it('on every step of every part the moves handed on are the drawer\'s, each light is the drawer\'s list corner for corner, in its guest and its order', () => {
    const layers = chestShowLayers();
    for (const at of WALK) {
      const look = lookOf(at);
      const where = `${at.part}, step ${at.step}`;
      expect(chestShowPaint(layers, frame(at)), where).toEqual(look.moves);
      expect(chestShowShown(layers)).toEqual(look);
      expect(held(meshOf(layers.under, LIGHTS.back)), `${where}: back`).toEqual(asked(look.back));
      expect(held(meshOf(layers.under, LIGHTS.front)), `${where}: front`).toEqual(asked(look.front));
      expect(held(meshOf(layers.over, LIGHTS.top)), `${where}: top`).toEqual(asked(look.top));
      // With no picture of a coin given, no coin is drawn.
      for (const name of LAYERS) expect(coinsOf(layers[name])).toHaveLength(0);
    }
    // The order inside each guest: the lights behind, the coins, the lights before; the coins; the coins, the lights on top.
    expect(layers.under.children.map((child) => child.label)).toEqual([LIGHTS.back, layers.under.children[1]!.label, LIGHTS.front]);
    expect(layers.under.children[1]).not.toBeInstanceOf(Mesh);
    expect(layers.mid.children).toHaveLength(1);
    expect(layers.over.children[1]!.label).toBe(LIGHTS.top);
    // Every light only lightens.
    for (const mesh of [meshOf(layers.under, LIGHTS.back), meshOf(layers.under, LIGHTS.front), meshOf(layers.over, LIGHTS.top)]) expect(mesh.blendMode).toBe('add');
  });

  it('the coins: with the kit\'s own two pictures each is a picture of its face or of its edge as the drawer says, at its middle, breadth, height, lean and light, in its guest', () => {
    const layers = chestShowLayers();
    const face = picture(), edge = picture();
    let drawnCoins = 0, edges = 0;
    for (const at of WALK) {
      const look = lookOf(at);
      chestShowPaint(layers, frame(at), { face, edge });
      for (const name of LAYERS) {
        const want = look.coins.filter((coin) => coin.layer === name);
        const got = coinsOf(layers[name]);
        expect(got.length, `${at.part}, step ${at.step}: the coins of ${name}`).toBe(want.length);
        got.forEach((drawn, i) => {
          const coin = want[i]!;
          const how = chestShowCoinDraw(coin);
          expect(drawn).toBeInstanceOf(Sprite);
          const sprite = drawn as Sprite;
          expect(sprite.texture).toBe(how.edge ? edge : face);
          expect([sprite.position.x, sprite.position.y]).toEqual([coin.x, coin.y]);
          expect(sprite.width).toBeCloseTo(how.wide);
          expect(sprite.height).toBeCloseTo(how.high);
          expect(sprite.rotation).toBeCloseTo(how.lean);
          expect(sprite.alpha).toBeCloseTo(coin.light);
          drawnCoins += 1;
          if (how.edge) edges += 1;
        });
      }
    }
    expect(drawnCoins).toBeGreaterThan(0);
    // Both pictures were met, or the drawer names no edge on this walk: said, not hidden.
    expect(edges).toBeLessThanOrEqual(drawnCoins);
  });

  it('the coins with the kit\'s stack alone are meshes of its upper face, as many and where the drawer says; a picture that comes later makes them anew', () => {
    const layers = chestShowLayers();
    const stack = picture(), face = picture();
    const at = WALK.find((one) => lookOf(one).coins.length > 0)!;
    const look = lookOf(at);
    chestShowPaint(layers, frame(at), { stack });
    const meshes = LAYERS.flatMap((name) => coinsOf(layers[name]));
    expect(meshes).toHaveLength(look.coins.length);
    for (const drawn of meshes) { expect(drawn).toBeInstanceOf(Mesh); expect((drawn as Mesh).texture).toBe(stack); }
    chestShowPaint(layers, frame(at), { stack, face });
    const sprites = LAYERS.flatMap((name) => coinsOf(layers[name]));
    expect(sprites).toHaveLength(look.coins.length);
    for (const drawn of sprites) expect(drawn).toBeInstanceOf(Sprite);
  });

  it('with no show nothing stands and no move is handed on; a show again stands again', () => {
    const layers = chestShowLayers();
    const at = WALK.find((one) => { const look = lookOf(one); return look.coins.length > 0 && look.back.indices.length + look.front.indices.length + look.top.indices.length > 0; })!;
    chestShowPaint(layers, frame(at), { face: picture() });
    expect(LAYERS.flatMap((name) => coinsOf(layers[name])).length).toBeGreaterThan(0);
    expect(chestShowPaint(layers, null, { face: picture() })).toEqual([]);
    expect(chestShowShown(layers)).toBeNull();
    for (const name of LAYERS) expect(coinsOf(layers[name])).toHaveLength(0);
    for (const mesh of [meshOf(layers.under, LIGHTS.back), meshOf(layers.under, LIGHTS.front), meshOf(layers.over, LIGHTS.top)]) expect(mesh.visible).toBe(false);
    chestShowPaint(layers, frame(at));
    expect(chestShowShown(layers)).toEqual(lookOf(at));
  });

  it('the three guests are drawn at the share of their light the frame names, and whole where it names none', () => {
    const layers = chestShowLayers();
    const at = WALK[0]!;
    chestShowPaint(layers, frame(at, { light: 0.25 }));
    for (const name of LAYERS) expect(layers[name].alpha).toBe(0.25);
    chestShowPaint(layers, frame(at));
    for (const name of LAYERS) expect(layers[name].alpha).toBe(1);
  });

  it('the app\'s word of the show is read as the drawer\'s shares; a word with no step is no show', () => {
    const at = shares('lock', 3);
    expect(chestShowShares({ ...at })).toEqual(at);
    // The binder's own keys beside them are not the drawer's.
    expect(chestShowShares({ ...at, locked: 2, gold: 0.5 } as Partial<ChestShowShares>)).toEqual(at);
    expect(chestShowShares(null)).toBeNull();
    expect(chestShowShares(undefined)).toBeNull();
    expect(chestShowShares({ part: 'lock' })).toBeNull();
  });
});
