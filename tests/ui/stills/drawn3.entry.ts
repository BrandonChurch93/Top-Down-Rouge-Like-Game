// The page of tests/ui/stills/drawn3.mjs (O500; the lead's rule of Dec 3, 2026, 6:48 PM MT): the committed kit
// with its own pictures in a browser, and for each asked part, or part in a state, the painter of the app
// (src/ui/paint.ts) lays it alone on a dark canvas and the canvas's pixels are read. A part: against the empty
// canvas (the px it paints). A part in a state: against the same part with no state (the px the state changes).
// Beside each, what the reader says of it (tests/ui/fit/drawn.ts). Nothing of the game is typed here: the size
// of a pt is the wide window's, read by name. Not a part of the site.
import { Application } from 'pixi.js';
import type { Item } from '../../../src/ui/compose';
import type { Piece } from '../../../src/ui/kit-register';
import { committedKit, ScreenPainter } from '../../../src/ui/paint';
import { referenceSize, type Rect } from '../../../src/ui/window-rule';
import { drawnOf } from '../fit/drawn';

/** A part, its state where it is asked in one, and a box some carried layout gives it, in the layout's units. */
interface Case { part: string; state?: string; width: number; height: number }
interface Row extends Case { px: number; of: number; plain: number; drawn: boolean; how: string }

/** The room left about the box for a glow, in px: the tool's own, no number of the game. */
const ROOM = 96;
const CHANNELS = 4;

async function look(): Promise<Row[]> {
  const cases = (await (await fetch('cases.json')).json()) as Case[];
  const unit = referenceSize('computer').pxPerPt;
  const app = new Application();
  await app.init({ width: ROOM, height: ROOM, antialias: false, preserveDrawingBuffer: true, backgroundAlpha: 1, resolution: 1, autoDensity: false });
  document.body.appendChild(app.canvas);
  const kit = committedKit();
  await kit.ready;
  const painter = new ScreenPainter(kit);
  app.stage.addChild(painter.root);
  const copy = document.createElement('canvas');
  const pen = copy.getContext('2d', { willReadFrequently: true })!;
  const shot = (rect: Rect, piece: Piece | null): Uint8ClampedArray => {
    const item: Item = { kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, ...(piece === null ? {} : { piece }) };
    painter.show({ items: piece === null ? [] : [item], controls: [], scrolls: [] }, null, null);
    app.render();
    pen.clearRect(0, 0, copy.width, copy.height);
    pen.drawImage(app.canvas, 0, 0);
    return pen.getImageData(0, 0, copy.width, copy.height).data;
  };
  const differ = (a: Uint8ClampedArray, b: Uint8ClampedArray): number => {
    let n = 0;
    for (let i = 0; i < a.length; i += CHANNELS) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2] || a[i + 3] !== b[i + 3]) n += 1;
    return n;
  };
  const rows: Row[] = [];
  for (const one of cases) {
    const rect: Rect = { x: ROOM, y: ROOM, width: one.width * unit, height: one.height * unit };
    const [w, h] = [Math.ceil(rect.width) + 2 * ROOM, Math.ceil(rect.height) + 2 * ROOM];
    app.renderer.resize(w, h);
    [copy.width, copy.height] = [w, h];
    const bare: Piece = { part: one.part, pt: unit, unit };
    const empty = shot(rect, null);
    const plain = shot(rect, bare);
    const said = drawnOf(kit.register, one.state === undefined ? bare : { ...bare, state: one.state }, rect);
    const verdict = one.state === undefined || said.state === null ? said.part : said.state;
    const px = one.state === undefined ? differ(empty, plain) : differ(plain, shot(rect, { ...bare, state: one.state }));
    rows.push({ ...one, px, of: w * h, plain: differ(empty, plain), drawn: verdict.drawn, how: verdict.how });
  }
  return rows;
}

(window as unknown as { look: Promise<{ rows: Row[]; faults: readonly string[] }> }).look = look().then((rows) => ({ rows, faults: committedKit().faults() }));
