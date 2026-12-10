// The hairline rules fade at their ends as their files say (the order the lead mailed on Dec 4, 2026, 12:13 AM MT:
// the radial drawer, the fog, then the rules). A rule's fill is one linear gradient whose colours do not all say
// their place: "linear-gradient(90deg,#0000,#b58a2e 40%,#b58a2e)", four colours with two places, or three colours
// and no angle. Before this the composer gave each as its first solid colour, so a rule's ends stood hard where
// they fade. Held here: the words are read by the page's own rule (a first colour with no place is at the start,
// a last at the end, the ones between evenly between their placed neighbours; no angle is from the top to the
// foot); every rule of the carried files is read; the composer tells them to the painter; a piece with a stroke
// of its own (the chest's ribbons) is left as it was until its own rev. The made-up boxes are made up; every
// share is read from the words it stands in.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, sweepOf, washOf } from '../../src/ui/compose';
import type { Composed, Item, Wash } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { patience } from './fit/patience';
import { isEdgeBand } from './fit/edge-band';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

type Plate = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
const washes = (items: readonly Item[]): (Plate & { wash: Wash })[] => items.filter((item): item is Plate & { wash: Wash } => item.kind !== 'text' && item.wash !== undefined);
const linearOnly = (wash: Wash): boolean => wash.ground === null && wash.layers.length === 1 && 'from' in wash.layers[0]!;

function composed(file: LayoutFile): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
}

const LINEAR = 'linear-gradient(';
const FOG = /^fog /;
/** A plain piece of a file whose fill is one linear gradient and that is no fog: a rule, or a ribbon where it has a stroke. */
const lined = (el: LayoutElement): boolean => el.hidden !== true && el.part === undefined && el.picture === undefined && typeof el.fill === 'string' && el.fill.trim().startsWith(LINEAR) && el.fill.split('gradient(').length === 2 && !FOG.test(el.name);
const stroked = (el: LayoutElement): boolean => el.stroke !== undefined;

describe('the words of a rule (sweepOf)', () => {
  const box: Rect = { x: 40, y: 20, width: 600, height: 4 };
  const NEAR = 9;

  it('a first colour with no place is at the start, a last at the end; one between two placed neighbours stands evenly between them', () => {
    const three = sweepOf('linear-gradient(90deg,#0000,#b58a2e 40%,#b58a2e)', box)!;
    expect(three.stops.map((s) => s.at)).toEqual([0, 40 / 100, 1]);
    expect(three.stops[0]!.paint.alpha).toBe(0);
    expect(three.stops[1]!.paint).toEqual({ color: 0xb58a2e, alpha: 1 });
    expect(three.from.x).toBeCloseTo(box.x, NEAR); expect(three.to.x).toBeCloseTo(box.x + box.width, NEAR);
    const four = sweepOf('linear-gradient(90deg,#0000,#b58a2e 20%,#b58a2e 80%,#0000)', box)!;
    expect(four.stops.map((s) => s.at)).toEqual([0, 20 / 100, 80 / 100, 1]);
    const even = sweepOf('linear-gradient(90deg,#000,#111,#222,#333 90%,#444)', box)!;
    even.stops.forEach((s, i) => expect(s.at).toBeCloseTo([0, 30 / 100, 60 / 100, 90 / 100, 1][i]!, NEAR));
  });

  it('with no angle the line goes from the top to the foot, the middle colour half way', () => {
    const down = sweepOf('linear-gradient(#0000,#b58a2e,#0000)', box)!;
    expect(down.from.y).toBeCloseTo(box.y, NEAR); expect(down.to.y).toBeCloseTo(box.y + box.height, NEAR);
    expect(down.from.x).toBeCloseTo(box.x + box.width / 2, NEAR); expect(down.to.x).toBeCloseTo(box.x + box.width / 2, NEAR);
    expect(down.stops.map((s) => s.at)).toEqual([0, 1 / 2, 1]);
    expect(down).toEqual(sweepOf('linear-gradient(180deg,#0000,#b58a2e,#0000)', box));
  });

  it('RED CONTROL: a place that goes back, a colour that cannot be read, a side in words and a plain colour are not read', () => {
    for (const css of ['linear-gradient(90deg,#000 60%,#111 40%,#222)', 'linear-gradient(90deg,red,#111)', 'linear-gradient(to right,#000,#111)', 'linear-gradient(90deg,#000)', '#b58a2e']) expect(sweepOf(css, box), css).toBeNull();
  });
});

describe('the rules of the carried layouts', () => {
  it('every piece of one linear gradient that is no fog is read as a line with its colours in their places; the counts are printed, with a stroke and without', () => {
    const forms: Record<string, number> = {};
    let rules = 0;
    let ribbons = 0;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) for (const { el } of everyElement(file)) {
      if (!lined(el) || el.box === undefined) continue;
      const [, , width, height] = el.box as [number, number, number, number];
      const made = washOf(el.fill!, { x: 0, y: 0, width, height }, { width, height }, false);
      expect(made, `${screen}/${name} ${el.name}`).not.toBeNull();
      expect(linearOnly(made!), `${screen}/${name} ${el.name}`).toBe(true);
      if (stroked(el)) ribbons += 1; else rules += 1;
      const form = `${made!.layers[0]!.stops.length} colours${/^linear-gradient\(\s*-?[\d.]+deg/.test(el.fill!.trim()) ? '' : ', no angle'}${stroked(el) ? ', with a stroke' : ''}`;
      forms[form] = (forms[form] ?? 0) + 1;
    }
    console.log(`rules: read as a line: ${rules} with no stroke, ${ribbons} with a stroke; by form: ${JSON.stringify(forms)}`);
    expect(rules).toBeGreaterThan(0);
  }, patience('rulesEveryPiece'));

  it('the composer tells a rule in sight to the painter as its line, and a piece with a stroke of its own as before; the counts are printed', () => {
    const told: Record<string, number> = {};
    let files = 0;
    for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) {
      const all = everyElement(file).map((e) => e.el);
      const own = all.filter((el) => lined(el) && !stroked(el));
      // The fog's soft sides and bands are lines too (tests/ui/fog.test.ts holds them): counted apart.
      const fog = all.filter((el) => FOG.test(el.name) && lined({ ...el, name: '' }));
      // An edge's bands are lines too (tests/ui/edge.test.ts holds them, O1624): left out here by the file's own fills.
      const fills = all.flatMap((el) => typeof el.fill === 'string' ? [el.fill] : []);
      const made = washes(composed(file).items).filter((item) => linearOnly(item.wash) && !isEdgeBand(fills, item.rect, item.wash));
      // No more than the file holds (a piece a window cuts wholly away is not composed), and none with a stroke.
      expect(made.length, `${screen}/${name}`).toBeLessThanOrEqual(own.length + fog.length);
      for (const item of made) expect(item.stroke, `${screen}/${name}`).toBeNull();
      // Counted in the files that hold no fog, where every line told is a rule's.
      if (fog.length === 0 && made.length > 0) { told[screen] = (told[screen] ?? 0) + made.length; files += 1; }
    }
    const sum = Object.values(told).reduce((a, b) => a + b, 0);
    console.log(`rules: told as lines at the files' stance, in the files with no fog: ${sum} in ${files} files of ${Object.keys(told).length} screens`);
    expect(sum).toBeGreaterThan(0);
  }, patience('rulesEveryFile'));
});

describe('the painter and a rule', () => {
  type Paint = typeof import('../../src/ui/paint');
  let paint: Paint;
  const rect: Rect = { x: 30, y: 10, width: 400, height: 2 };
  const BYTE = 255;
  const CH = 4;

  beforeAll(async () => {
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    paint = await import('../../src/ui/paint');
  });

  it('the bytes of a rule that fades in: clear at its first end, the whole colour from its placed colour on, and the colour never darker on the way (no black of the clear end mixed in)', () => {
    const wash = washOf('linear-gradient(90deg,#0000,#b58a2e 40%,#b58a2e)', rect, { width: rect.width, height: rect.height }, false)!;
    const n = paint.GLOW_SIDE;
    const bytes = paint.washBytes(rect, wash);
    const at = (col: number): number[] => [...bytes.slice(col * CH, col * CH + CH)];
    expect(at(0)[3]!).toBeLessThanOrEqual(CH);
    const gold = [0xb5, 0x8a, 0x2e, BYTE];
    const full = Math.ceil(n * (40 / 100));
    for (const col of [full, n / 2, n - 1]) expect(at(col)).toEqual(gold);
    for (let col = 1; col <= full; col += 1) expect(at(col)[3]!).toBeGreaterThanOrEqual(at(col - 1)[3]!);
    // Laid with its strength in: at every dot the red is the gold's red by the strength, as a page fades toward a clear colour.
    for (let col = 0; col < full; col += 1) expect(Math.abs(at(col)[0]! - (gold[0]! * at(col)[3]!) / BYTE)).toBeLessThanOrEqual(1);
  });
});
