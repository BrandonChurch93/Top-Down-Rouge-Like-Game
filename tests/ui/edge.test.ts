// A fill of gradients that fade from the sides of a box is an edge, not a ground: the layouts' own boss
// warning carries one, and it must not paint the window over. Each side's fade is drawn AS a fade (O1624, the
// lead's order of Dec 5, 2026, 11:40 AM MT: "the fade drawn AS a fade, the strength falling from the border to
// nothing over the layouts depth, no hard inner edge, in every layout that uses edgeBands";
// game-plan/SCREENS-run.md l.943: "a soft danger-red edge vignette"). Before it each side was one flat band at
// half the colour's strength, with a hard inner edge. The strength on a real canvas is read by
// tests/ui/stills/outline-edge-check.mjs.
import './fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { compose, edgeBands, parsePaint } from '../../src/ui/compose';
import type { Item, Sweep, Wash } from '../../src/ui/compose';
import { each } from '../../src/ui/bind';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow } from '../../src/ui/window-rule';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile, WINDOW_NAMES, windowOf } from '../app/helpers';
import { patience } from './fit/patience';

type Paint = typeof import('../../src/ui/paint');
const BYTE = 255;
const CH = 4;
/** The depths a band's strength is read at, from its border side inward, each a share of the band's depth further in. */
const DEPTHS = 4;
const SIDE_FADE = /linear-gradient\(to /g;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
// The windows of the config (its list holds a note beside them).
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

/** The one fade of a band: a line from the border side to the band's inner side. Null for any other ground. */
function fadeOf(wash: Wash | undefined): Sweep | null {
  if (wash === undefined || wash.ground !== null || wash.layers.length !== 1) return null;
  const layer = wash.layers[0]!;
  if ('radii' in layer) return null;
  return layer.stops[layer.stops.length - 1]!.paint.alpha === 0 ? layer : null;
}

/** The strength (a byte) of a band's picture at `DEPTHS` depths from its border side, and last at its innermost dot. */
function strengths(paint: Paint, rect: Rect, wash: Wash): number[] {
  const fade = fadeOf(wash)!;
  const n = paint.GLOW_SIDE;
  const bytes = paint.washBytes(rect, wash);
  const across = fade.from.y === fade.to.y;
  const inward = across ? fade.to.x > fade.from.x : fade.to.y > fade.from.y;
  const middle = Math.floor(n / 2);
  const dot = (share: number): number => {
    const i = Math.min(n - 1, Math.floor(share * n));
    const along = inward ? i : n - 1 - i;
    return bytes[((across ? middle : along) * n + (across ? along : middle)) * CH + (CH - 1)]!;
  };
  return [...Array.from({ length: DEPTHS }, (_, i) => dot(i / DEPTHS)), dot(1)];
}

/** A fade's strengths: near the colour's own at the border, less at each depth, nothing at the innermost dot. */
function falls(read: number[], alpha: number, what: string): void {
  expect(read[0]!, what).toBeGreaterThan((BYTE * alpha * (DEPTHS - 1)) / DEPTHS);
  for (let i = 1; i < read.length; i += 1) expect(read[i]!, `${what}, depth ${i} of ${JSON.stringify(read)}`).toBeLessThan(read[i - 1]!);
  expect(read[read.length - 1]!, what).toBe(0);
}

describe('an edge of gradients', () => {
  let paint: Paint;
  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    paint = await import('../../src/ui/paint');
  });

  const file = layoutFile('boss_warning', 'warning_giant', 'computer');
  const edge = [...each(file.elements)].find((el) => el.fill !== undefined && el.fill.includes('linear-gradient(to '));

  it('the boss warning carries one, and it is laid as one band a side, as deep as its fade, each band a fade from the border side to nothing', () => {
    expect(edge).toBeDefined();
    const px = Number(/([\d.]+)px/.exec(edge!.fill!)![1]);
    const [x, y, width, height] = edge!.box as [number, number, number, number];
    const box = { x, y, width, height };
    const bands = edgeBands(edge!.fill!, box, 1)!;
    const sides = edge!.fill!.match(SIDE_FADE)!.length;
    expect(bands.length).toBe(sides);
    const colour = parsePaint(edge!.fill!)!;
    const borders = new Set<string>();
    for (const band of bands) {
      expect(Math.min(band.rect.width, band.rect.height)).toBe(px);
      const fade = fadeOf(band.wash);
      expect(fade, 'a band is one fade to nothing').not.toBeNull();
      expect(fade!.stops[0]!.paint).toEqual(colour);
      expect(fade!.stops[fade!.stops.length - 1]!.paint.color).toBe(colour.color);
      // The fade is as long as the band is deep, and starts on a side of the box.
      expect(Math.hypot(fade!.to.x - fade!.from.x, fade!.to.y - fade!.from.y)).toBe(px);
      const side = fade!.from.y === fade!.to.y ? (fade!.from.x === box.x ? 'left' : fade!.from.x === box.x + box.width ? 'right' : '') : fade!.from.y === box.y ? 'top' : fade!.from.y === box.y + box.height ? 'bottom' : '';
      expect(side).not.toBe('');
      borders.add(side);
      falls(strengths(paint, band.rect, band.wash), colour.alpha, side);
    }
    expect(borders.size).toBe(sides);
    const covered = bands.reduce((sum, b) => sum + b.rect.width * b.rect.height, 0);
    expect(covered).toBeLessThan(box.width * box.height);
  });

  it('a plain colour and a ground gradient are no edge', () => {
    expect(edgeBands(file.elements.find((el) => el.fill !== undefined && !el.fill.includes('gradient'))?.fill ?? '#000', { x: 0, y: 0, width: 1, height: 1 }, 1)).toBeNull();
  });

  it('every carried layout that holds such an edge, in its own window: the composer tells the painter one fade a side, and no flat band', () => {
    let files = 0;
    let bands = 0;
    const screens = new Set<string>();
    for (const name of WINDOWS) {
      const lay = layoutWindow(windowOf(name));
      for (const id of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
        for (const leaf of readdirSync(new URL(`${id}/`, LAYOUTS)).filter((f) => new RegExp(`_${lay.family}(_t\\d+)?\\.json$`).test(f))) {
          const text = readFileSync(new URL(`${id}/${leaf}`, LAYOUTS), 'utf8');
          const sides = text.match(SIDE_FADE)?.length ?? 0;
          if (sides === 0) continue;
          const carried = JSON.parse(text) as LayoutFile;
          const edges = [...each(carried.elements)].filter((el) => el.fill !== undefined && el.fill.includes('linear-gradient(to '));
          const colours = new Set(edges.map((el) => parsePaint(el.fill!)!.color));
          const items: Item[] = compose(carried, lay, { overScene: true, words, nameOf, deviceScale: 1 }).items;
          // A fade of an edge's own colour (a rule that fades at its ends is one fade too, in its own colour).
          const fades = items.filter((item) => item.kind === 'rect' && colours.has(fadeOf(item.wash)?.stops[0]!.paint.color ?? NaN)) as (Item & { kind: 'rect' })[];
          expect(fades.length, `${id}/${leaf}`).toBe(sides);
          for (const item of fades) {
            const start = fadeOf(item.wash)!.stops[0]!.paint;
            expect(item.fill, `${id}/${leaf}`).toBeNull();
            falls(strengths(paint, item.rect, item.wash!), start.alpha, `${id}/${leaf}`);
          }
          // No band is left flat: no plain box of an edge's colour stands in the picture.
          expect(items.filter((item) => item.kind === 'rect' && item.wash === undefined && item.fill !== null && item.piece === undefined && colours.has(item.fill.color)).length, `${id}/${leaf}`).toBe(0);
          files += 1;
          bands += fades.length;
          screens.add(id);
        }
      }
    }
    console.log(`edge: ${bands} fades in ${files} carried files of ${[...screens].sort().join(', ')}`);
    expect(files).toBeGreaterThan(0);
  }, patience('rulesEveryFile'));
});
