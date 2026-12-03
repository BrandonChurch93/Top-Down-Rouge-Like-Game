// The dev page of the picture seam (src/contracts/world.ts; kit/REQUESTS.md R1). It is the dev page of a
// level's scene (dev.ts: the same canvas, the same real run, the same `window.sceneDev`), and on top of it
// `window.seamDev` registers a painter of the page's own for the Boar Raider: a coded shadow, then a plain
// test texture as wide and as tall as the body's two radii, standing on its feet. The texture is a canvas
// drawn here by code (a square, a cross, a mark in one corner so that a mirror shows): no picture file, no
// sheet, nothing of src/world/ but its register, and nothing here is in the built site.
import { Texture } from 'pixi.js';
import type { WorldPainter } from '../../../contracts/world';
import { ANY, FLAG, register, unregister } from '../../../world/index';
import { setFrameSource } from '../view';
import './dev';

const BODY = 'enemy_la1_boar_raider';
const FRAME = 'seam-test/body';
/** The test texture's side in pixels, and its colours: the page's own, nothing of the game. */
const SIDE = 64;
const FILL = '#19c8e6';
const LINE = '#102a44';
const CORNER = '#ffe14a';

function testTexture(): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = SIDE;
  canvas.height = SIDE;
  const c = canvas.getContext('2d');
  if (!c) throw new Error('The seam page could not make its test texture: the browser gave no 2d context');
  const edge = SIDE / 16;
  c.fillStyle = LINE;
  c.fillRect(0, 0, SIDE, SIDE);
  c.fillStyle = FILL;
  c.fillRect(edge, edge, SIDE - 2 * edge, SIDE - 2 * edge);
  c.fillStyle = LINE;
  c.fillRect(SIDE / 2 - edge / 2, edge, edge, SIDE - 2 * edge);
  c.fillRect(edge, SIDE / 2 - edge / 2, SIDE - 2 * edge, edge);
  // The corner the body looks to: the top right of the frame as drawn, so a mirrored body shows it top left.
  c.fillStyle = CORNER;
  c.fillRect(SIDE - 5 * edge, edge, 4 * edge, 4 * edge);
  return Texture.from(canvas);
}

let texture: Texture | null = null;
let painted = 0;
let dead = 0;

/**
 * A coded shadow under the feet, then the picture; a body hit a moment ago is laid once more, added. A dead
 * body (the item's `deadAt`) lies: the same picture half as tall and half as strong, for as long as the scene
 * lists it, so that a still shows the dead on the list. The shares here are the page's own.
 */
const painter: WorldPainter = (it, s) => {
  painted++;
  const r = it.size;
  const lies = it.deadAt !== undefined;
  if (lies) dead++;
  const a = (it.flags & FLAG.untargetable ? 1 / 2 : 1) * (lies ? 1 / 2 : 1);
  const tall = lies ? r : 2 * r;
  s.add('disc', it.x, it.y + r, r, r / 3, 0, 0x000000, a / 3);
  s.picture(FRAME, it.x, it.y + r, it.facing * 2 * r, tall, 0, 0xffffff, a, 1 / 2, 1);
  if (it.flags & FLAG.flash) s.picture(FRAME, it.x, it.y + r, it.facing * 2 * r, tall, 0, 0xffffff, a, 1 / 2, 1, true);
};

/**
 * The measure of the ground's reach (the floors painter's ask): the ground laid as one box of exactly the
 * item's x2 by y2 in a colour nothing else wears, and no margin of the stand-in's. A pixel at the canvas's rim
 * that stays the clear colour is a place the item's reach did not cover.
 */
const GROUND_MARK = 0xff00ff;
/** The measure's control: the box laid this much (L) narrower and lower than the item says. 0 in the measure. */
let groundLess = 0;
const groundBox: WorldPainter = (it, s) => {
  s.add('box', it.x, it.y, it.x2 - groundLess, it.y2 - groundLess, 0, GROUND_MARK, 1);
};
let reading: CanvasRenderingContext2D | null = null;

const seamDev = {
  body: BODY,
  frame: FRAME,
  /** The painter on (every form of the Boar Raider) or off; with it off the page is the dev page as it was. */
  paint(on: boolean): void {
    unregister('enemy', BODY, ANY);
    setFrameSource(null);
    if (!on) return;
    texture ??= testTexture();
    const held = texture;
    setFrameSource((name) => (name === FRAME ? held : null));
    register('enemy', BODY, ANY, painter);
  },
  /** How many times the painter was asked since the last call of this. */
  painted(): number {
    const n = painted;
    painted = 0;
    return n;
  },
  /** How many of those were dead bodies, since the last call of this. */
  dead(): number {
    const n = dead;
    dead = 0;
    return n;
  },
  /**
   * The ground as the measuring box (on), or as it was (off). `less` is the measure's control: a box that much
   * (L) smaller than the item's reach must leave bare pixels, or the reading sees nothing.
   */
  groundBox(on: boolean, less = 0): void {
    unregister('ground', ANY, ANY);
    groundLess = on ? less : 0;
    if (on) register('ground', ANY, ANY, groundBox);
  },
  /**
   * One picture drawn at `alpha`, and its rim read: how many pixels of the canvas's outermost line there are,
   * and how many of them are the clear colour (bare: nothing was laid there). With the shake of that picture.
   */
  rim(alpha: number): { rim: number; bare: number; shakeL: number; roll: number } {
    window.sceneDev.show(alpha, 'none');
    const stage = document.getElementById('stage') as HTMLCanvasElement;
    if (!reading) {
      const copy = document.createElement('canvas');
      copy.width = stage.width;
      copy.height = stage.height;
      reading = copy.getContext('2d', { willReadFrequently: true });
      if (!reading) throw new Error('The seam page could not read its canvas: the browser gave no 2d context');
    }
    const w = stage.width;
    const h = stage.height;
    reading.drawImage(stage, 0, 0);
    let rim = 0;
    let bare = 0;
    const line = (x: number, y: number, lw: number, lh: number): void => {
      const px = reading!.getImageData(x, y, lw, lh).data;
      for (let i = 0; i < px.length; i += 4) {
        rim++;
        if (px[i] === 0 && px[i + 1] === 0 && px[i + 2] === 0) bare++;
      }
    };
    line(0, 0, w, 1);
    line(0, h - 1, w, 1);
    line(0, 0, 1, h);
    line(w - 1, 0, 1, h);
    const shake = window.sceneDev.shake();
    return { rim, bare, shakeL: shake.amplitudeL, roll: shake.roll };
  },
};

declare global {
  interface Window { seamDev: typeof seamDev }
}
window.seamDev = seamDev;
