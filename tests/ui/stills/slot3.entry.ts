// The page of tests/ui/stills/slot3.mjs (the keeper's row O500, what is left of it: `slot | filled`, a state the
// styles give no look of its own, tests/ui/fit/drawn.ts `no_look`): for each asked carried file that holds a slot
// in the state `filled` and a slot in no state, the file is composed for the window as the page composes it and
// laid by the painter of the app; the first filled slot and the first empty one of its size are read from the
// canvas, each with `ROOM` about its box. Then the two plates are laid ALONE (nothing of the file but the one
// slot's own plate) and read at the same places. Counted: the pixels in which the two differ as composed (what a
// player has to tell a filled slot from an empty one by) and in which the two plates alone differ (what the two
// ELEMENTS' own plates differ by: FOUND at the first run, Dec 13, 2026, to be the opacity the carried file gives
// an empty slot, over the plate's whole box; the styles give the state no look (src/ui/state-look.ts); held by
// tests/ui/paint-slot-empty.test.ts). A sheet: a row a file, EMPTY at the left and FILLED at the right as composed,
// then the two plates alone, enlarged. No number of the game: the files are the carry's, the window the config's.
// Not a part of the site.
import { Application, Graphics } from 'pixi.js';
import showcase from '../../../config/showcase.json';
import styles from '../../../src/data/ui/styles.json';
import { compose, parsePaint, type Composed, type Item } from '../../../src/ui/compose';
import { wellOf, type Piece } from '../../../src/ui/kit-register';
import type { LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { committedKit, ScreenPainter } from '../../../src/ui/paint';
import { layoutWindow, referenceWindow, type Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';

interface Case { path: string; shape: string; part: string; state: string }
/** What was counted of one file: the two boxes, the pixels read of each, and those in which the two differ. */
export interface Row { name: string; empty: Rect; filled: Rect; px: number; composed: number; plates: number; rest: boolean }

const CHANNELS = 4;
const COLOURS = 3;
/** The room read about a slot's box, in px, and how many times the sheet shows a slot enlarged: the tool's own. */
const ROOM = 8;
const ZOOM = 2;
const TRIES = 6;

const st = styles as unknown as { treatments: Record<string, { color?: string }> };
const name = new URLSearchParams(location.search).get('window') ?? '';
const win = referenceWindow(name, (showcase.windows as unknown as Record<string, { width: number; height: number }>)[name]!);
const lay = layoutWindow(win);

async function boot(): Promise<{ cases: string[]; look: (at: number) => Promise<Row | null>; sheet: () => string }> {
  const cases = ((await (await fetch('cases.json')).json()) as Case[]).filter((one) => one.shape === lay.family);
  await widths();
  await document.fonts.ready;
  const app = new Application();
  // As the game's own canvas is made (src/core/renderer.ts): one canvas pixel a device pixel, no smoothing of edges.
  await app.init({ width: lay.widthPx, height: lay.heightPx, antialias: false, preserveDrawingBuffer: true, backgroundAlpha: 1, resolution: 1, autoDensity: false, preference: 'webgl' });
  document.body.appendChild(app.canvas);
  const kit = committedKit();
  await kit.ready;
  app.stage.addChild(new Graphics().rect(0, 0, app.screen.width, app.screen.height).fill({ color: parsePaint(st.treatments['ink']?.color ?? '')?.color ?? 0 }));
  const painter = new ScreenPainter(kit);
  app.stage.addChild(painter.root);
  const copy = document.createElement('canvas');
  const pen = copy.getContext('2d', { willReadFrequently: true })!;
  const options = {
    overScene: false, words, nameOf, deviceScale: win.deviceScale,
    cut: (part: string): boolean => kit.register.parts[part] !== undefined,
    well: (piece: Piece, rect: Rect): Rect => wellOf(kit.register, piece, rect),
  };
  /** The picture of a box with its room, as the canvas stands. */
  const read = (rect: Rect): ImageData => {
    const [x, y] = [Math.floor(rect.x) - ROOM, Math.floor(rect.y) - ROOM];
    const [w, h] = [Math.ceil(rect.width) + ROOM + ROOM, Math.ceil(rect.height) + ROOM + ROOM];
    [copy.width, copy.height] = [w, h];
    pen.drawImage(app.canvas, x, y, w, h, 0, 0, w, h);
    return pen.getImageData(0, 0, w, h);
  };
  const laid = (made: Composed, rects: readonly Rect[]): ImageData[] => { painter.show(made, null, null); app.render(); return rects.map(read); };
  const same = (a: ImageData, b: ImageData): boolean => a.data.length === b.data.length && a.data.every((value, i) => value === b.data[i]);
  /** Laid until a second laying is the first to the pixel: a picture that came late is not counted. */
  const stood = (made: Composed, rects: readonly Rect[]): { pictures: ImageData[]; rest: boolean } => {
    let pictures = laid(made, rects);
    let rest = false;
    for (let t = 0; t < TRIES && !rest; t += 1) { const again = laid(made, rects); rest = again.every((one, i) => same(one, pictures[i]!)); pictures = again; }
    return { pictures, rest };
  };
  const differ = (a: ImageData, b: ImageData): number => {
    if (a.data.length !== b.data.length) return -1;
    let n = 0;
    for (let i = 0; i < a.data.length; i += CHANNELS) for (let c = 0; c < COLOURS; c += 1) if (a.data[i + c] !== b.data[i + c]) { n += 1; break; }
    return n;
  };
  const kept: { row: Row; pictures: ImageData[] }[] = [];

  const look = async (at: number): Promise<Row | null> => {
    const one = cases[at]!;
    const file = (await (await fetch(`layouts/${one.path}`)).json()) as LayoutFile;
    const made = compose(file, lay, options);
    const slots = made.items.filter((item): item is Item & { piece: Piece } => 'piece' in item && item.piece !== undefined && item.piece.part === one.part);
    const filled = slots.find((item) => item.piece.state === one.state);
    if (filled === undefined) return null;
    const bare = slots.filter((item) => item.piece.state === undefined);
    const empty = bare.find((item) => item.rect.width === filled.rect.width && item.rect.height === filled.rect.height) ?? bare[0];
    if (empty === undefined) return null;
    const rects = [empty.rect, filled.rect];
    const whole = stood(made, rects);
    const alone = stood({ items: [empty, filled], controls: [], scrolls: [] }, rects);
    const row: Row = { name: one.path, empty: empty.rect, filled: filled.rect, px: whole.pictures[0]!.width * whole.pictures[0]!.height, composed: differ(whole.pictures[0]!, whole.pictures[1]!), plates: differ(alone.pictures[0]!, alone.pictures[1]!), rest: whole.rest && alone.rest };
    kept.push({ row, pictures: [...whole.pictures, ...alone.pictures] });
    return row;
  };

  /** Every file looked at, a row each: EMPTY and FILLED as composed, then the two plates alone, each enlarged. */
  const sheet = (): string => {
    const out = document.createElement('canvas');
    out.width = Math.max(1, ...kept.map(({ pictures }) => pictures.reduce((sum, one) => sum + one.width * ZOOM + 1, 0)));
    out.height = Math.max(1, kept.reduce((sum, { pictures }) => sum + Math.max(...pictures.map((one) => one.height)) * ZOOM + 1, 0));
    const ink = out.getContext('2d')!;
    ink.imageSmoothingEnabled = false;
    let y = 0;
    for (const { pictures } of kept) {
      let x = 0;
      for (const one of pictures) {
        [copy.width, copy.height] = [one.width, one.height];
        pen.putImageData(one, 0, 0);
        ink.drawImage(copy, 0, 0, one.width, one.height, x, y, one.width * ZOOM, one.height * ZOOM);
        x += one.width * ZOOM + 1;
      }
      y += Math.max(...pictures.map((one) => one.height)) * ZOOM + 1;
    }
    return out.toDataURL('image/png');
  };
  return { cases: cases.map((one) => one.path), look, sheet };
}

(window as unknown as { slot3: Promise<unknown> }).slot3 = boot().then((made) => ({ ...made, faults: (): readonly string[] => committedKit().faults() }));
