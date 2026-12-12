// THE RED BUTTON OF "DELETE SAVE", STEP 2, LIES ON NO PAINTED PIXEL OF ITS PANEL'S BAND, AND STANDS CLEAR OF IT
// (row O609 of the keeper's list, clause (c): "Delete save step 2, upright phone, the red button's corner on the
// panel's inner gold line". Floor reader 7 MEASURED it clear on a still, Dec 10, 2026: "22 px of plain ground
// right of the rim" at "row y 1582", "21 px under it" at "column x 801", and found "No test of main" "that
// holds it": "a still's measure, not a held row". The app's builder's yes of Dec 11, 2026, 6:26 AM MT: "one file
// under tests/ui", "B measures the clearance and judges no look".)
//
// THE ROW'S WINDOW IS THE UPRIGHT PHONE; every file of the step is read, of every window and Text size, found by
// being in the screen's folder: the fault is the same fault wherever the button stands in a panel's corner.
// THE CORNER IS WHERE IT IS NEAREST: the frame's picture cuts its inner corner aslant, so the band reaches
// further in there than at the middle of an edge. The still's two figures were read at the middle of the
// button's right edge and of its foot; the least, at the corner, is smaller. Both are printed.
//
// WHAT IS MEASURED, under Node, with no still and no page: the carried file of the step is composed in its
// family's own window (src/ui/compose.ts) and its panel and its red button are each PAINTED by the screen's own
// painter (src/ui/paint.ts `ScreenPainter`), which is handed pictures of no colour, as large as the register
// says each file is. What the painter lays is then read: the box the button's plate takes as drawn, and every
// crop of the panel's frame with the part of the picture it shows and where it lies in the window. The frame's
// own picture (the kit's file, a PNG) is read to its pixels (tools/lib/png.mjs), and each pixel of the window is
// answered through the crop that covers it: PAINTED where the picture is not clear there.
//  - `under`: the pixels of the window in the plate's drawn box at which the frame is painted. The fault of the
//    row is one or more.
//  - `right`, `foot`: the fewest clear pixels from the plate's right edge rightwards, row by row, and from its
//    foot downwards, column by column, to the frame's first painted pixel. A row or a column that meets no
//    paint before the panel's box ends is no measure and fails by name: the band is there to be met.
// No look is judged: no width is asked of the clearance, only that there is some. The measure is printed.
//
// WHAT IT IS NOT: (1) the plate's box as drawn stands for the button; the clear margin of the plate's own
// picture (a WEBP, not read under Node) is counted as button, so the clearance printed is the least it can be,
// and a still shows a few pixels more. (2) The picture is read at its nearest pixel, the canvas draws it
// smoothed: an edge as drawn may stand a pixel of the picture from the edge read here. (3) No still is made and
// no browser is asked: this holds what the composer and the painter lay, not what a graphics card draws.
// No number of the game is typed: the boxes are the carried files', the sizes the register's.
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { COMMITTED, addressOf } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { decodePng } from '../../tools/lib/png.mjs';
import { everyElement, layoutsOf } from './fit/walk';
import type { Held } from './fit/walk';

type Pixi = typeof import('pixi.js');
type Paint = typeof import('../../src/ui/paint');
let pixi: Pixi;
let paint: Paint;

beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (tests/ui/warning-walk.ts).
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  pixi = await import('pixi.js');
  paint = await import('../../src/ui/paint');
});

/** The screen's folder and the head of its second step's files: names of the tree, no number of the game. */
const SCREEN = 'delete_save';
const STEP = 'step2_';
/** The row's own window, as its files name it. */
const ROWS_FAMILY = 'upright_phone';
/** The word on the red button, by its key: the button is the element of the file that bears it, and its plate the part that element names. */
const WORD = 'menu.save.delete_btn';
/** The panel's frame, the part the row names. */
const PANEL = 'panel.frame';
/** The folder the site is built from: the register's addresses are read from it. */
const SITE = '../../public/';
const PNG = '.png';

type Plated = Item & { kind: 'rect' };
interface Box { left: number; top: number; right: number; bottom: number }
/** A crop of the frame as the painter laid it: the part of the picture it shows, where it lies, and whether it is mirrored. */
interface Crop { of: Rect; at: Box; flipX: boolean; flipY: boolean }
interface Picture { width: number; height: number; data: Uint8Array }
interface Read { part: string; plate: Box; panel: Box; crops: Crop[]; picture: Picture }
type Kid = { label: string; children?: Kid[]; scale: { x: number; y: number }; texture?: { frame: Rect }; getBounds(): { minX: number; minY: number; maxX: number; maxY: number } };

const boxOf = (kid: Kid): Box => { const b = kid.getBounds(); return { left: b.minX, top: b.minY, right: b.maxX, bottom: b.maxY }; };
const holds = (outer: Rect, inner: Rect): boolean => outer.x <= inner.x && outer.y <= inner.y && outer.x + outer.width >= inner.x + inner.width && outer.y + outer.height >= inner.y + inner.height;

/** A kit of the committed register whose every picture is of no colour and as large as the register says its file is. */
function sizedKit(): Kit {
  const held = new Map<string, InstanceType<Pixi['Texture']>>();
  const texture = (address: string): InstanceType<Pixi['Texture']> | undefined => {
    const had = held.get(address);
    if (had !== undefined) return had;
    const row = Object.values(COMMITTED.parts).find((part) => addressOf(part.file) === address);
    if (row === undefined) return undefined;
    const made = new pixi.Texture({ source: new pixi.TextureSource({ width: row.size[0], height: row.size[1] }) });
    held.set(address, made);
    return made;
  };
  return { register: COMMITTED, texture, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] } as Kit;
}

/** The one thing the painter laid for an item that bears its part's name. */
function laidOf(item: Plated): Kid {
  const painter = new paint.ScreenPainter(sizedKit());
  painter.show({ items: [item], controls: [], scrolls: [] }, null, null);
  const found: Kid[] = [];
  const walk = (kid: Kid): void => { if (kid.label === item.piece!.part) found.push(kid); for (const child of kid.children ?? []) walk(child); };
  walk(painter.root as unknown as Kid);
  if (found.length !== 1) throw new Error(`the painter laid ${found.length} things named ${item.piece!.part}, not one.`);
  return found[0]!;
}

/** The step's file composed in its family's own window and its red button and panel painted: what is read of them. */
function read(held: Held): Read {
  const family = held.file.shape;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const made = compose(held.file, layoutWindow(win), { overScene: true, words, nameOf, deviceScale: win.deviceScale });
  const of = (part: string): Plated[] => made.items.filter((item): item is Plated => item.kind === 'rect' && item.piece?.part === part);
  const worded = everyElement(held.file).filter(({ el }) => el.text_key === WORD && typeof el.part === 'string');
  if (worded.length !== 1) throw new Error(`${held.name}: ${worded.length} elements bear ${WORD} on a part, not the one red button.`);
  const part = worded[0]!.el.part as string;
  const buttons = of(part);
  if (buttons.length !== 1) throw new Error(`${held.name}: ${buttons.length} items of ${part}, not the one red button.`);
  const button = buttons[0]!;
  // The panel the button stands in: the last laid frame whose box holds the button's (the screen under the prompt has a panel too).
  const panel = of(PANEL).filter((item) => holds(item.rect, button.rect)).at(-1);
  if (panel === undefined) throw new Error(`${held.name}: no ${PANEL} holds the red button's box.`);
  const frame = laidOf(panel);
  const crops = (frame.children ?? []).filter((kid) => kid.texture !== undefined).map((kid): Crop => ({ of: kid.texture!.frame, at: boxOf(kid), flipX: kid.scale.x < 0, flipY: kid.scale.y < 0 }));
  if (crops.length === 0) throw new Error(`${held.name}: the painter laid the frame by no crop; this test reads crops.`);
  const file = COMMITTED.parts[PANEL]!.file;
  if (!file.endsWith(PNG)) throw new Error(`${PANEL} ships as ${file}: this test reads a PNG.`);
  const picture = decodePng(readFileSync(new URL(SITE + addressOf(file), import.meta.url))) as Picture;
  return { part, plate: boxOf(laidOf(button)), panel: boxOf(frame), crops, picture };
}

const CHANNELS = 4;
const ALPHA = 3;
/** Is the frame painted at the pixel of the window whose left top corner is (x, y)? Read at the pixel's middle, through the crop that covers it. */
function painted(r: Read, x: number, y: number): boolean {
  const [mx, my] = [x + 1 / 2, y + 1 / 2];
  for (const crop of r.crops) {
    if (mx < crop.at.left || mx >= crop.at.right || my < crop.at.top || my >= crop.at.bottom) continue;
    const u = (mx - crop.at.left) / (crop.at.right - crop.at.left);
    const v = (my - crop.at.top) / (crop.at.bottom - crop.at.top);
    const px = Math.min(r.picture.width - 1, Math.floor(crop.of.x + (crop.flipX ? 1 - u : u) * crop.of.width));
    const py = Math.min(r.picture.height - 1, Math.floor(crop.of.y + (crop.flipY ? 1 - v : v) * crop.of.height));
    if (r.picture.data[(py * r.picture.width + px) * CHANNELS + ALPHA]! > 0) return true;
  }
  return false;
}

interface Measure { under: number; right: number; foot: number; /** The same at the plate's middle row and middle column alone: where a still's reader measured it. */ midRight: number; midFoot: number }
/** The measure of a plate's box against the frame as painted. The loops end with the boxes: each is bounded by the panel's own. */
function measure(r: Read, plate: Box, who: string): Measure {
  const [x0, x1, y0, y1] = [Math.floor(plate.left), Math.ceil(plate.right), Math.floor(plate.top), Math.ceil(plate.bottom)];
  let under = 0;
  for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) if (painted(r, x, y)) under += 1;
  const [midY, midX] = [Math.floor((plate.top + plate.bottom) / 2), Math.floor((plate.left + plate.right) / 2)];
  let [midRight, midFoot] = [Number.NaN, Number.NaN];
  let right = Number.POSITIVE_INFINITY;
  for (let y = y0; y < y1; y += 1) {
    let x = x1;
    while (x < r.panel.right && !painted(r, x, y)) x += 1;
    if (!(x < r.panel.right)) throw new Error(`${who}: row ${y} meets no paint of the frame right of the plate before the panel ends.`);
    right = Math.min(right, x - x1);
    if (y === midY) midRight = x - x1;
  }
  let foot = Number.POSITIVE_INFINITY;
  for (let x = x0; x < x1; x += 1) {
    let y = y1;
    while (y < r.panel.bottom && !painted(r, x, y)) y += 1;
    if (!(y < r.panel.bottom)) throw new Error(`${who}: column ${x} meets no paint of the frame under the plate before the panel ends.`);
    foot = Math.min(foot, y - y1);
    if (x === midX) midFoot = y - y1;
  }
  return { under, right, foot, midRight, midFoot };
}

const files = layoutsOf(SCREEN).filter((held) => held.name.startsWith(STEP));

describe('the red button of Delete save, step 2, against its panel\'s band as painted (O609 (c))', () => {
  it('the step has files, and one or more of the row\'s own window', () => {
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((held) => held.file.shape === ROWS_FAMILY).length).toBeGreaterThan(0);
  });

  for (const held of files) {
    it(`${held.name}: the plate lies on no painted pixel of the frame, with clear pixels to its right and under it`, () => {
      const r = read(held);
      const m = measure(r, r.plate, held.name);
      console.info(`${held.name}: ${r.part} ${JSON.stringify(r.plate)} in panel ${JSON.stringify(r.panel)}; under ${m.under} px; clear right ${m.right} px at the least (${m.midRight} px at its middle row), clear under ${m.foot} px at the least (${m.midFoot} px at its middle column)`);
      expect(m.under, `${held.name}: pixels of the frame's paint under the plate`).toBe(0);
      expect(m.right, `${held.name}: clear pixels right of the plate`).toBeGreaterThan(0);
      expect(m.foot, `${held.name}: clear pixels under the plate`).toBeGreaterThan(0);
    });

    it(`${held.name}: RED CONTROL: the same plate moved right by its clearance and one pixel more, or down likewise, lies on the frame's paint`, () => {
      const r = read(held);
      const m = measure(r, r.plate, held.name);
      const moved = (dx: number, dy: number): Box => ({ left: r.plate.left + dx, top: r.plate.top + dy, right: r.plate.right + dx, bottom: r.plate.bottom + dy });
      const count = (plate: Box): number => {
        let n = 0;
        for (let y = Math.floor(plate.top); y < Math.ceil(plate.bottom); y += 1) for (let x = Math.floor(plate.left); x < Math.ceil(plate.right); x += 1) if (painted(r, x, y)) n += 1;
        return n;
      };
      expect(count(moved(m.right + 1, 0))).toBeGreaterThan(0);
      expect(count(moved(0, m.foot + 1))).toBeGreaterThan(0);
      // By the clearance alone it still lies on none: the measure is the edge itself.
      expect(count(moved(m.right, 0))).toBe(0);
      expect(count(moved(0, m.foot))).toBe(0);
    });
  }
});
