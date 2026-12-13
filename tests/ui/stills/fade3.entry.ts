// The page of tests/ui/stills/fade3.mjs (the keeper's row O753: the ramp of a row that fades at its window's
// sides, MEASURED PIXEL FOR PIXEL against the same row with the fade off; src/ui/compose.ts `Item.fade`,
// src/ui/paint.ts `Faded` and `fadeBands`; research/round7/compose/SCHEMA.md l.627: "the row is clear at the
// window's edge and whole at that width inward, in a straight ramp", "Nothing is laid over the ground").
// A carried file that names a fade is composed for the window as the page composes it and laid by the painter of
// the app three times at the same place: FADED (as composed), WHOLE (the same things with their `fade` taken
// off) and GONE (the fading things left out: what lies under the row). The page then reads its own pixels in the
// rows of each fade's window, the canvas wide: a pixel of FADED must stand between GONE and WHOLE at THE SHARE
// OF ITS OWN PLACE in the mask (`fadeBands`: none at the window's edge, all at the fade's width inward, straight
// between; all in the middle; none outside the window), each colour, within `NEAR`. Each file is looked at twice:
// AT REST (as carried) and MOVED to the middle of its row's way, where it fades at both sides.
// The three are laid again after they were read and must be as they were: a picture that came late is no ramp.
// A MADE CASE takes another picture for FADED (WHOLE: the fade off; GONE: the row clear): the tool asks both and
// each must fail, or the look proves nothing.
// No number of the game: the files are the carry's, the window the config's by name, the widths the composer's.
// Not a part of the site.
import { Application, Graphics } from 'pixi.js';
import showcase from '../../../config/showcase.json';
import styles from '../../../src/data/ui/styles.json';
import { compose, parsePaint, type Composed, type Fade, type Item } from '../../../src/ui/compose';
import { wellOf, type Piece } from '../../../src/ui/kit-register';
import type { LayoutFile } from '../../../src/ui/layouts';
import { widths } from '../../../src/ui/own-words';
import { committedKit, fadeBands, ScreenPainter, type Band } from '../../../src/ui/paint';
import { layoutWindow, referenceWindow, type Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';

/** A carried file that names a fade: its path under src/ui/layouts and its family. */
interface Case { path: string; shape: string }
const STATES = ['faded', 'whole', 'gone'] as const;
type State = (typeof STATES)[number];
/** What was counted of one fade of one file in one look. */
export interface Row {
  name: string; moved: boolean; made: State | null; rect: Rect; left: number; right: number;
  /** Pixels read: the whole rows of the fade's window, the canvas wide. */
  px: number;
  /** Of them in a ramp, at the left and at the right; those of each where WHOLE and GONE differ (the ramp has something to fade); those of them where FADED is neither. */
  rampLeft: number; rampRight: number; inkLeft: number; inkRight: number; between: number;
  /** Pixels of the whole middle, those of them where WHOLE and GONE differ, and the pixels outside the window. */
  middle: number; middleInk: number; outside: number;
  /** Pixels further than `NEAR` from the share of their place, by where they lie; the furthest, in steps of a colour, and its place. */
  offRamp: number; offMiddle: number; offOutside: number; worst: number; worstAt: [number, number] | null;
  /** Pixels where FADED is not WHOLE, and where it is not GONE. */
  notWhole: number; notGone: number;
  /** The three pictures stood as they were when laid again. */
  rest: boolean;
}

const CHANNELS = 4;
const COLOURS = 3;
/**
 * How far a colour of FADED may stand from the share of its place, in its own steps of 256. Reckoned, and set
 * BEFORE the first run: WHOLE and GONE are each read to half a step (weighed by the share, together half a step);
 * the row is drawn into a picture of its own (its colour and its cover each to half a step), that picture is
 * weighed by the mask's (half a step) and the outcome laid on the ground (half a step): two and a half, so 3.
 * The tool's own, no number of the game.
 */
const NEAR = 3;
/** The most times the three are laid over until they stand as they were. */
const TRIES = 6;
/** The sheet: how many times a ramp is shown enlarged, and the room about a fade's window, in px. */
const ZOOM = 6;
const ROOM = 12;

const st = styles as unknown as { treatments: Record<string, { color?: string }> };
const name = new URLSearchParams(location.search).get('window') ?? '';
const win = referenceWindow(name, (showcase.windows as unknown as Record<string, { width: number; height: number }>)[name]!);
const lay = layoutWindow(win);

/** The things of a state: as composed; with no thing fading; with the fading things left out. */
function inState(made: Composed, state: State): Composed {
  if (state === 'faded') return made;
  const items = state === 'gone' ? made.items.filter((item) => item.fade === undefined)
    : made.items.map((item): Item => { if (item.fade === undefined) return item; const { fade, ...rest } = item; void fade; return rest as Item; });
  return { ...made, items };
}

/** How much of the row shows at a place across, by the mask's bands: none outside them. */
function shareAt(bands: readonly Band[], x: number): number {
  for (const band of bands) {
    if (x < band.rect.x || x > band.rect.x + band.rect.width) continue;
    return band.rect.width > 0 ? band.from + (band.to - band.from) * ((x - band.rect.x) / band.rect.width) : Math.max(band.from, band.to);
  }
  return 0;
}

async function boot(): Promise<{ cases: string[]; look: (at: number, moved: boolean, made: State | null) => Promise<Row[]>; sheet: (at: number, moved: boolean) => Promise<{ url: string; differ: number[] }> }> {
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
  const wide = app.canvas.width;
  const copy = document.createElement('canvas');
  const pen = copy.getContext('2d', { willReadFrequently: true })!;
  const options = {
    overScene: false, words, nameOf, deviceScale: win.deviceScale,
    cut: (part: string): boolean => kit.register.parts[part] !== undefined,
    well: (piece: Piece, rect: Rect): Rect => wellOf(kit.register, piece, rect),
  };
  const files = new Map<number, LayoutFile>();
  const fileOf = async (at: number): Promise<LayoutFile> => {
    if (!files.has(at)) files.set(at, (await (await fetch(`layouts/${cases[at]!.path}`)).json()) as LayoutFile);
    return files.get(at)!;
  };
  /** The file composed at rest, or with each row that pans moved to the middle of its way. */
  const composed = async (at: number, moved: boolean): Promise<Composed> => {
    const file = await fileOf(at);
    const rest = compose(file, lay, options);
    if (!moved) return rest;
    const scroll = Object.fromEntries(rest.scrolls.filter((s) => s.axis === 'x' && s.over > 0).map((s) => [s.name, s.over / 2]));
    return compose(file, lay, { ...options, scroll });
  };
  const fadesOf = (made: Composed): Fade[] => [...new Set(made.items.flatMap((item) => (item.fade === undefined ? [] : [item.fade])))];
  /** The rows of the canvas that hold every fade's window. */
  const stripOf = (fades: readonly Fade[]): { top: number; high: number } => {
    const top = Math.max(0, Math.floor(Math.min(...fades.map((fade) => fade.rect.y))));
    const foot = Math.min(app.canvas.height, Math.ceil(Math.max(...fades.map((fade) => fade.rect.y + fade.rect.height))));
    return { top, high: Math.max(0, foot - top) };
  };
  const shot = (made: Composed, state: State, top: number, high: number): Uint8ClampedArray => {
    painter.show(inState(made, state), null, null);
    app.render();
    [copy.width, copy.height] = [wide, high];
    pen.drawImage(app.canvas, 0, top, wide, high, 0, 0, wide, high);
    return pen.getImageData(0, 0, wide, high).data;
  };
  const same = (a: Uint8ClampedArray, b: Uint8ClampedArray): boolean => a.length === b.length && a.every((value, i) => value === b[i]);
  /** The three pictures of the strip, laid until a second laying of each is the first to the pixel. */
  const threeOf = (made: Composed, top: number, high: number): { three: Uint8ClampedArray[]; rest: boolean } => {
    let three = STATES.map((state) => shot(made, state, top, high));
    let rest = false;
    for (let t = 0; t < TRIES && !rest; t += 1) {
      const again = STATES.map((state) => shot(made, state, top, high));
      rest = again.every((data, i) => same(data, three[i]!));
      three = again;
    }
    return { three, rest };
  };

  const look = async (at: number, moved: boolean, made: State | null): Promise<Row[]> => {
    const laid = await composed(at, moved);
    const fades = fadesOf(laid);
    if (fades.length === 0) return [];
    const { top, high } = stripOf(fades);
    const { three, rest } = threeOf(laid, top, high);
    const [whole, gone] = [three[STATES.indexOf('whole')]!, three[STATES.indexOf('gone')]!];
    const faded = three[STATES.indexOf(made ?? 'faded')]!;
    return fades.map((fade, f): Row => {
      const bands = fadeBands(fade, fade.rect.y, fade.rect.height);
      const middleOf = fade.rect.x + fade.rect.width / 2;
      const row: Row = {
        name: `${cases[at]!.path} fade ${f}`, moved, made, rect: fade.rect, left: fade.left, right: fade.right, px: 0,
        rampLeft: 0, rampRight: 0, inkLeft: 0, inkRight: 0, between: 0, middle: 0, middleInk: 0, outside: 0,
        offRamp: 0, offMiddle: 0, offOutside: 0, worst: 0, worstAt: null, notWhole: 0, notGone: 0, rest,
      };
      const from = Math.max(top, Math.ceil(fade.rect.y)), to = Math.min(top + high, Math.floor(fade.rect.y + fade.rect.height));
      for (let x = 0; x < wide; x += 1) {
        // A pixel reaches from x to x + 1: the least and the most of the row that shows across it.
        const shares = [shareAt(bands, x), shareAt(bands, x + 1 / 2), shareAt(bands, x + 1)];
        const lo = Math.min(...shares), hi = Math.max(...shares);
        const kind = hi <= 0 ? 'outside' : lo >= 1 ? 'middle' : 'ramp';
        const atLeft = x + 1 / 2 < middleOf;
        for (let y = from; y < to; y += 1) {
          const i = ((y - top) * wide + x) * CHANNELS;
          row.px += 1;
          let far = 0, ink = 0, fromWhole = 0, fromGone = 0;
          for (let c = 0; c < COLOURS; c += 1) {
            const w = whole[i + c]!, g = gone[i + c]!, v = faded[i + c]!;
            const one = g + (w - g) * lo, two = g + (w - g) * hi;
            const least = Math.min(one, two), most = Math.max(one, two);
            far = Math.max(far, v < least ? least - v : v > most ? v - most : 0);
            ink = Math.max(ink, Math.abs(w - g));
            fromWhole = Math.max(fromWhole, Math.abs(v - w));
            fromGone = Math.max(fromGone, Math.abs(v - g));
          }
          if (fromWhole > 0) row.notWhole += 1;
          if (fromGone > 0) row.notGone += 1;
          if (kind === 'ramp') {
            if (atLeft) row.rampLeft += 1; else row.rampRight += 1;
            if (ink > NEAR) { if (atLeft) row.inkLeft += 1; else row.inkRight += 1; if (fromWhole > 0 && fromGone > 0) row.between += 1; }
          } else if (kind === 'middle') { row.middle += 1; if (ink > NEAR) row.middleInk += 1; } else row.outside += 1;
          if (far > NEAR) { if (kind === 'ramp') row.offRamp += 1; else if (kind === 'middle') row.offMiddle += 1; else row.offOutside += 1; }
          if (far > row.worst) { row.worst = far; row.worstAt = [x, y]; }
        }
      }
      return row;
    });
  };

  /**
   * One picture of a look for a reader: FADED, WHOLE and GONE one under another (the strip of the fades' windows with
   * `ROOM` about it), and under them each ramp of the first fade enlarged `ZOOM` times, in the same order. `differ`:
   * how many pixels of the strip differ between FADED and WHOLE, FADED and GONE, WHOLE and GONE.
   */
  const sheet = async (at: number, moved: boolean): Promise<{ url: string; differ: number[] }> => {
    const laid = await composed(at, moved);
    const fades = fadesOf(laid);
    const strip = stripOf(fades);
    const top = Math.max(0, strip.top - ROOM), high = Math.min(app.canvas.height, strip.top + strip.high + ROOM) - top;
    const { three } = threeOf(laid, top, high);
    const count = (a: Uint8ClampedArray, b: Uint8ClampedArray): number => { let n = 0; for (let i = 0; i < a.length; i += CHANNELS) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n += 1; return n; };
    const differ = [count(three[0]!, three[1]!), count(three[0]!, three[2]!), count(three[1]!, three[2]!)];
    const fade = fades[0]!;
    const sides = [fade.left > 0 ? { x: fade.rect.x - ROOM, width: fade.left + ROOM + ROOM } : null, fade.right > 0 ? { x: fade.rect.x + fade.rect.width - fade.right - ROOM, width: fade.right + ROOM + ROOM } : null]
      .flatMap((side) => (side === null ? [] : [{ x: Math.max(0, Math.floor(side.x)), width: Math.ceil(side.width) }]));
    const out = document.createElement('canvas');
    out.width = Math.max(wide, ...sides.map((side) => side.width * ZOOM));
    out.height = STATES.length * (high + 1) + sides.length * STATES.length * (high * ZOOM + 1);
    const ink = out.getContext('2d')!;
    ink.imageSmoothingEnabled = false;
    const small = document.createElement('canvas');
    [small.width, small.height] = [wide, high];
    const smallPen = small.getContext('2d')!;
    let y = 0;
    const pictures = three.map((data) => new ImageData(new Uint8ClampedArray(data), wide, high));
    for (const picture of pictures) { smallPen.putImageData(picture, 0, 0); ink.drawImage(small, 0, y); y += high + 1; }
    for (const side of sides) for (const picture of pictures) { smallPen.putImageData(picture, 0, 0); ink.drawImage(small, side.x, 0, side.width, high, 0, y, side.width * ZOOM, high * ZOOM); y += high * ZOOM + 1; }
    return { url: out.toDataURL('image/png'), differ };
  };
  return { cases: cases.map((one) => one.path), look, sheet };
}

(window as unknown as { fade3: Promise<unknown> }).fade3 = boot().then((made) => ({ ...made, near: NEAR, faults: (): readonly string[] => committedKit().faults() }));
