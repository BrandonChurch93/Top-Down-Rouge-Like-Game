// THE CHEST'S SHOW, DRAWN (kit/addenda/030-the-chests-show.md; the lead's ruling of Dec 6, 2026, 10:49 PM MT on
// the look the second screens helper filmed: "YES, wire it"; his order of the same mail: "a seam that lays a
// drawers children among the painters own, under the heading and the items, the coins over").
//
// WHAT IT IS. The app's hand between the look's pure drawer (src/ui/chest-show-look.ts: what MOVES, what is
// LIT and what COINS fly on a step, from the app's count of the show and from where the screen laid the chest)
// and the picture. It draws the drawer's lists into three Containers, which the painter seats among its own
// children at the depths the chest's binder names (src/ui/paint.ts `ScreenPainter.guest`), and hands back the
// drawer's moves, which the painter lays on its own pieces by their depth's name (`ScreenPainter.move`).
//
// THE SEAM, said plainly:
//  1. THREE GUESTS, seated once (src/app/game.ts): `under` at CHEST_SHOW_DEPTHS.under (straight over the
//     chest, under the heading and the items), `mid` at CHEST_SHOW_DEPTHS.mid (over the items, under the gold
//     counter), `over` at CHEST_SHOW_DEPTHS.over (over the counter, under Skip and a lesson's plate). A screen
//     that names none of the three depths holds none of the three: the painter seats a guest only where the
//     composed screen names its depth.
//  2. IN `under`: the lights `back`, then the coins of the layer `under`, then the lights `front`. In `mid`:
//     its coins. In `over`: its coins, then the lights `top`. Every light is ADDED light (it only lightens),
//     drawn with the picture of the Level Up moment's paint (src/app/level-up-show.ts `lightBytes`), as that
//     moment draws its own.
//  3. THE MOVES go to the painter by the depth's name: the painter scales what it laid of that depth about
//     the point, moves it, and draws it at the move's share of its own light. Nothing of the painter's is
//     reached into here.
//
// It reads no setting, no clock and no state of the game: what stands is its frame's. No number of the game is
// in it. The coin's picture: the kit's own two (`coin.face.not_approved`, `coin.edge.not_approved`: KIT 101)
// where the register holds them; where it does not, the upper face of the kit's `icon.coin` on a round mesh
// (the lead's order of Dec 6, 2026, 11:15 PM MT: "draw with them when the register holds them, and as meshes
// when it does not"). With no picture of a coin loaded, no coin is drawn.
import { BufferImageSource, Container, Mesh, MeshGeometry, Sprite, Texture } from 'pixi.js';
import { CHEST_SHOW_DEPTHS, chestShowCoinDraw, chestShowLook, chestShowPlaces } from '../ui/chest-show-look';
import type { ChestShowCoin, ChestShowLayer, ChestShowLights, ChestShowLook, ChestShowMove, ChestShowShares } from '../ui/chest-show-look';
import type { Depth } from '../ui/compose';
import { addressOf } from '../ui/kit-register';
import type { KitRegister } from '../ui/kit-register';
import { lightBytes, lightsArrays } from './level-up-show';

/** The three guests, by the drawer's own names of its layers. */
export type ChestShowLayers = Record<ChestShowLayer, Container>;
/** The depth each guest is seated at (the chest's binder lays the three). */
export const CHEST_SHOW_SEATS: Record<ChestShowLayer, string> = { under: CHEST_SHOW_DEPTHS.under, mid: CHEST_SHOW_DEPTHS.mid, over: CHEST_SHOW_DEPTHS.over };
const LAYERS: readonly ChestShowLayer[] = ['under', 'mid', 'over'];

/** One drawn picture of the show: the app's count (ui.chestShow), what the screen laid (`Composed.depths`) and the window as drawn. */
export interface ChestShowFrame {
  shares: ChestShowShares;
  depths: readonly Depth[];
  window: { width: number; height: number };
  /** The share of their own light the three guests are drawn at (the calm frame's fade: what is left of it); absent: whole. */
  light?: number;
}

/**
 * The app's word of the show (src/ui/flow.ts, RunUi.chestShow) as the drawer reads it, or null where no show
 * stands or the word names no step (a page that counts none, a binder's test).
 */
export function chestShowShares(word: Partial<ChestShowShares> | null | undefined): ChestShowShares | null {
  if (word === null || word === undefined) return null;
  const { part, step, steps, place, count, sinceFlash, rays, steady } = word;
  if (part === undefined || step === undefined || steps === undefined || count === undefined) return null;
  return { part, step, steps, place: place ?? null, count, sinceFlash: sinceFlash ?? null, rays: rays ?? false, steady: steady ?? false };
}

/** The pictures a coin is drawn with: the kit's face and edge, or the kit's stack of coins for the mesh of its upper face; any may be missing. */
export interface CoinPictures { face?: Texture | undefined; edge?: Texture | undefined; stack?: Texture | undefined }

/** The kit's rows of the show's coin (KIT 101) and of the coins of the HUD's counter. */
export const COIN_PARTS = { face: 'coin.face.not_approved', edge: 'coin.edge.not_approved', stack: 'icon.coin' } as const;

/** The coin's pictures as the kit holds them now: each where the register names its row and its picture has come. */
export function coinPictures(kit: { register: KitRegister; texture(address: string): Texture | undefined }): CoinPictures {
  const of = (part: string): Texture | undefined => {
    const row = kit.register.parts[part];
    return row === undefined ? undefined : kit.texture(addressOf(row.file));
  };
  return { face: of(COIN_PARTS.face), edge: of(COIN_PARTS.edge), stack: of(COIN_PARTS.stack) };
}

/**
 * PICK (the look as filmed, src/ui/chest-show-look.ts, its head: "every figure of LOOK ... is the look's own"):
 * the upper face of the top coin of the kit's `icon.coin`, as shares of that picture: its middle and its half
 * breadth and half height. A figure of a picture, not of the game; it goes when KIT 101's coin joins.
 */
export const STACK_FACE = { x: 0.665, y: 0.235, rx: 0.3, ry: 0.2 } as const;
/** The corners round a coin's mesh: a count of the drawing. */
const ROUND = 20;
const TURN = Math.PI * 2;
const HALF = 2;
const WHOLE = 1;

let lights: Texture | null = null;
/** The picture the lights are drawn with: the Level Up paint's own bytes (the gold, then the palest the paint goes). */
function lightPicture(): Texture {
  if (lights === null) {
    const side = Math.sqrt(lightBytes('paint').length / 4);
    lights = new Texture({ source: new BufferImageSource({ resource: lightBytes('paint'), width: side, height: side, alphaMode: 'premultiplied-alpha', scaleMode: 'linear', addressMode: 'clamp-to-edge' }) });
  }
  return lights;
}

function lightMesh(label: string): Mesh {
  const mesh = new Mesh({ geometry: new MeshGeometry({ positions: new Float32Array(0), uvs: new Float32Array(0), indices: new Uint32Array(0) }), texture: lightPicture() });
  mesh.label = label;
  // Light that only lightens.
  mesh.blendMode = 'add';
  mesh.visible = false;
  return mesh;
}

/** A round mesh of the stack's upper face: a circle of radius one about its own middle. */
function faceMesh(stack: Texture): Mesh {
  const positions = [0, 0];
  const uvs: number[] = [STACK_FACE.x, STACK_FACE.y];
  const indices: number[] = [];
  for (let i = 0; i < ROUND; i += 1) {
    const a = (TURN * i) / ROUND;
    positions.push(Math.cos(a), Math.sin(a));
    uvs.push(STACK_FACE.x + Math.cos(a) * STACK_FACE.rx, STACK_FACE.y + Math.sin(a) * STACK_FACE.ry);
  }
  for (let i = 0; i < ROUND; i += 1) indices.push(0, 1 + i, 1 + ((i + 1) % ROUND));
  const mesh = new Mesh({ geometry: new MeshGeometry({ positions: new Float32Array(positions), uvs: new Float32Array(uvs), indices: new Uint32Array(indices) }), texture: stack });
  mesh.label = COIN;
  return mesh;
}

/** The label of a coin's drawing, and of the three lights. */
export const COIN = 'chest.show.coin';
export const LIGHTS = { back: 'chest.show.back', front: 'chest.show.front', top: 'chest.show.top' } as const;

interface Kept {
  back: Mesh; front: Mesh; top: Mesh;
  /** The holder of each layer's coins, between its lights. */
  coins: Record<ChestShowLayer, Container>;
  /** What the coins that stand were drawn with: another picture come, they are made anew. */
  with: string;
  look: ChestShowLook | null;
}
const kept = new WeakMap<ChestShowLayers, Kept>();

function keptOf(layers: ChestShowLayers): Kept {
  let k = kept.get(layers);
  if (k === undefined) {
    const coins = { under: new Container(), mid: new Container(), over: new Container() };
    k = { back: lightMesh(LIGHTS.back), front: lightMesh(LIGHTS.front), top: lightMesh(LIGHTS.top), coins, with: '', look: null };
    // The order inside each guest (the drawer's word): back, the coins, front; the coins; the coins, top.
    layers.under.addChild(k.back, coins.under, k.front);
    layers.mid.addChild(coins.mid);
    layers.over.addChild(coins.over, k.top);
    kept.set(layers, k);
  }
  return k;
}

function fill(mesh: Mesh, list: ChestShowLights | null): void {
  mesh.visible = list !== null && list.indices.length > 0;
  if (!mesh.visible || list === null) return;
  const a = lightsArrays(list);
  const g = mesh.geometry;
  g.positions = a.positions;
  g.uvs = a.uvs;
  g.indices = a.indices;
}

/** One coin, laid on its drawing: its middle, its breadth and height as it turns, its lean, its light. */
function layCoin(drawn: Container, coin: ChestShowCoin, pictures: CoinPictures): void {
  const { wide, high, lean, edge } = chestShowCoinDraw(coin);
  drawn.position.set(coin.x, coin.y);
  drawn.rotation = lean;
  drawn.alpha = coin.light;
  if (drawn instanceof Sprite) {
    drawn.texture = edge && pictures.edge !== undefined ? pictures.edge : pictures.face!;
    drawn.setSize(wide, high);
  } else {
    // The stack's picture as the kit holds it now (one let go and come again is another).
    if (drawn instanceof Mesh && pictures.stack !== undefined) drawn.texture = pictures.stack;
    drawn.scale.set(wide / HALF, high / HALF);
  }
}

const NOT_BUILT_YET: boolean = true;

/** The three guests: three Containers of the app's own, empty until a picture of the show is laid. */
export function chestShowLayers(): ChestShowLayers {
  const layers: ChestShowLayers = { under: new Container(), mid: new Container(), over: new Container() };
  for (const name of LAYERS) layers[name].label = CHEST_SHOW_SEATS[name];
  return layers;
}

/**
 * Fill the three guests for one drawn picture and give back the drawer's moves, for the painter. `frame` null
 * (no show stands): the three are left with nothing shown and no move is given.
 */
export function chestShowPaint(layers: ChestShowLayers, frame: ChestShowFrame | null, pictures: CoinPictures = {}): readonly ChestShowMove[] {
  const k = keptOf(layers);
  // NOT BUILT YET (the red of the show's painting): no look is asked of the drawer and nothing is shown.
  const look = frame === null || NOT_BUILT_YET ? null : chestShowLook(frame.shares, chestShowPlaces(frame.depths, frame.window));
  k.look = look;
  for (const name of LAYERS) layers[name].alpha = frame?.light ?? WHOLE;
  fill(k.back, look?.back ?? null);
  fill(k.front, look?.front ?? null);
  fill(k.top, look?.top ?? null);
  // The coins: sprites of the kit's own coin where it has come, else meshes of the stack's upper face, else none.
  const how = pictures.face !== undefined ? 'kit' : pictures.stack !== undefined ? 'stack' : '';
  if (how !== k.with) {
    for (const name of LAYERS) for (const child of k.coins[name].removeChildren()) child.destroy();
    k.with = how;
  }
  for (const name of LAYERS) {
    const holder = k.coins[name];
    const list = look === null || how === '' ? [] : look.coins.filter((coin) => coin.layer === name);
    while (holder.children.length < list.length) {
      const made = how === 'kit' ? new Sprite({ texture: pictures.face!, anchor: 1 / HALF }) : faceMesh(pictures.stack!);
      made.label = COIN;
      holder.addChild(made);
    }
    holder.children.forEach((child, i) => {
      const coin = list[i];
      child.visible = coin !== undefined;
      if (coin !== undefined) layCoin(child, coin, pictures);
    });
  }
  return look?.moves ?? [];
}

/** What the guests hold now: the drawer's own look, or null where nothing is shown. For the tests and the page's checks. */
export function chestShowShown(layers: ChestShowLayers): ChestShowLook | null {
  return kept.get(layers)?.look ?? null;
}
