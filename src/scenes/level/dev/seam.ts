// The dev page of the picture seam (src/contracts/world.ts; kit/REQUESTS.md R1). It is the dev page of a
// level's scene (dev.ts: the same canvas, the same real run, the same `window.sceneDev`), and on top of it
// `window.seamDev` registers a painter of the page's own for the Boar Raider: a coded shadow, then a plain
// test texture as wide and as tall as the body's two radii, standing on its feet. The texture is a canvas
// drawn here by code (a square, a cross, a mark in one corner so that a mirror shows): no picture file, no
// sheet, nothing of src/world/ but its register, and nothing here is in the built site.
import { Texture } from 'pixi.js';
import type { WorldPainter } from '../../../contracts/world';
import { ANY, FLAG, register, unregister } from '../../../world/index';
import type { PictureSink } from '../table';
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

/** A coded shadow under the feet, then the picture; a body hit a moment ago is laid once more, added. */
const painter: WorldPainter = (it, s) => {
  painted++;
  const r = it.size;
  const a = it.flags & FLAG.untargetable ? 1 / 2 : 1;
  s.add('disc', it.x, it.y + r, r, r / 3, 0, 0x000000, a / 3);
  s.picture(FRAME, it.x, it.y + r, it.facing * 2 * r, 2 * r, 0, 0xffffff, a, 1 / 2, 1);
  // The added picture is the scene's sink's own until the contract's file names it (asked of the lead).
  if (it.flags & FLAG.flash) (s as PictureSink).picture(FRAME, it.x, it.y + r, it.facing * 2 * r, 2 * r, 0, 0xffffff, a, 1 / 2, 1, true);
};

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
};

declare global {
  interface Window { seamDev: typeof seamDev }
}
window.seamDev = seamDev;
