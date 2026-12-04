// KIT'S MEASURE OF WHAT IS LACKING (the lead's order of Dec 3, 2026, 8:56 AM MT; O500, its rule of 6:48 PM MT):
// every part a carried layout names that is not drawn, and every state of a part that is not drawn, with how
// many elements name it and on how many screens. A reported number, not a red: the plain plate is the honest
// sign that a piece is missing, so nothing here fails on a count.
//
// THE RULE (6:48 PM MT): "the count takes a by_code row as drawn, and a styles' own state as drawn", on two
// conditions. (1) "a by_code row counts as drawn only where the painter's table holds a drawer for that row AND
// a still (or the draw calls of one) shows paint from it"; (2) "a state counts as drawn only where the styles
// name that state for that part AND the painter has a treatment for it that changes at least one px against the
// part's plain state. What fails (1) or (2) stays counted and is listed by name."
//
// Who says what: tests/ui/fit/drawn.ts (the reader) says of each element how it is drawn; this file holds the
// reader to the painter itself. For every name the old count held, and every part of `by_code` in a state, one
// carried file that names it is composed and laid by src/ui/paint.ts in node, and the draw calls are read: paint
// from the row's drawer (1), and what the painter lays for the state that it does not lay for the same file with
// that state taken off (2). The reader may call drawn only what the painter is seen to draw. The pixels
// themselves no test in node can read (it has no canvas): tests/ui/stills/drawn3.mjs counts them in a browser.
//   PRINT_LACKING=1 npx vitest run tests/ui/kit_lacking.test.ts
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { readRegister, REGISTER_FILE, wellOf, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { layoutWindow, referenceInsets, referenceSize, type Family, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { boxOf, drawnOf, type Verdict } from './fit/drawn';
import { patience } from './fit/patience';
import { layoutsOf, screenFolders } from './fit/walk';

const SEP = ' | ';
const pairOf = (part: string, state: string): string => `${part}${SEP}${state}`;

interface At { screen: string; name: string }
interface Tally { elements: number; screens: Set<string>; files: At[]; why?: string }
interface Lacking {
  named: number;
  /** The old rule: a row of `register.parts`, and for a state a part named under the row's `states`. */
  byRow: number;
  parts: Map<string, Tally>;
  states: Map<string, Tally>;
  /** The new rule: what the reader calls drawn, and the names it leaves, each with the reader's reason. */
  drawn: number;
  left: Map<string, Tally>;
  /** A part of `by_code` an element names in a state: the old count read no state of a part with no row. */
  codedStates: Map<string, Tally>;
}

function add(into: Map<string, Tally>, name: string, screen: string, file: string, why?: string): void {
  const row = into.get(name) ?? { elements: 0, screens: new Set<string>(), files: [], ...(why === undefined ? {} : { why }) };
  row.elements += 1;
  if (row.files.at(-1)?.screen !== screen || row.files.at(-1)?.name !== file) row.files.push({ screen, name: file });
  row.screens.add(screen);
  into.set(name, row);
}

const register: KitRegister = readRegister(JSON.parse(readFileSync(REGISTER_FILE, 'utf8'))).register;
const pieceOf = (el: LayoutElement): Piece => ({ part: el.part!, ...(el.state === undefined ? {} : { state: el.state }), pt: 1 });

let measured: Lacking | null = null;
function measure(): Lacking {
  if (measured !== null) return measured;
  const found: Lacking = { named: 0, byRow: 0, parts: new Map(), states: new Map(), drawn: 0, left: new Map(), codedStates: new Map() };
  const walk = (elements: readonly LayoutElement[], screen: string, file: string): void => {
    for (const el of elements) {
      if (el.part !== undefined) {
        found.named += 1;
        const row = register.parts[el.part]; // the old look-up: no row, the stand-in
        if (row === undefined) add(found.parts, el.part, screen, file);
        else {
          found.byRow += 1;
          if (el.state !== undefined && row.states?.[el.state] === undefined) add(found.states, pairOf(el.part, el.state), screen, file);
        }
        if (row === undefined && el.state !== undefined && register.by_code?.[el.part] !== undefined) add(found.codedStates, pairOf(el.part, el.state), screen, file);
        const said = drawnOf(register, pieceOf(el), boxOf(el));
        if (!said.part.drawn) add(found.left, el.part, screen, file, said.part.how);
        else if (said.state !== null && !said.state.drawn) add(found.left, pairOf(el.part, el.state!), screen, file, said.state.how);
        else found.drawn += 1;
      }
      walk(el.children ?? [], screen, file);
    }
  };
  for (const screen of screenFolders()) for (const { name, file } of layoutsOf(screen)) walk(file.elements, screen, name);
  measured = found;
  return found;
}

const sum = (rows: Map<string, Tally>): number => [...rows.values()].reduce((n, t) => n + t.elements, 0);
const lines = (rows: Map<string, Tally>): string[] =>
  [...rows].sort((a, b) => b[1].elements - a[1].elements || a[0].localeCompare(b[0])).map(([name, t]) => `${t.elements}\t${t.screens.size}\t${name}${t.why === undefined ? '' : `\t${t.why}`}`);

describe('the kit: what the carried layouts name and the register lacks', () => {
  it('counts every part and every state not drawn, by the old rule and by the new, and says the names left', () => {
    const found = measure();
    expect(found.named).toBe(found.byRow + sum(found.parts));
    expect(found.named).toBe(found.drawn + sum(found.left));
    for (const name of found.parts.keys()) expect(register.parts[name], name).toBeUndefined();
    // Nothing is left by the new rule that the old rule drew whole: a name left is one the old count held, or a
    // state of a part the record draws by code (the old count read no state of a part with no row).
    const before = new Set([...found.parts.keys(), ...found.states.keys()]);
    for (const name of found.left.keys()) expect(before.has(name) || found.codedStates.has(name), name).toBe(true);
    console.log([
      `kit_lacking: ${found.named} elements name a part. THE OLD RULE (a row, and a part named for the state): ${before.size} names (${found.parts.size} parts with no row, ${sum(found.parts)} elements; ${found.states.size} states with no part).`,
      `kit_lacking: THE NEW RULE (O500: a by_code row with paint from its drawer, a styles' own state with a treatment that is not the plain part): ${found.left.size} names left, ${sum(found.left)} elements: ${[...found.left].sort((x, y) => y[1].elements - x[1].elements || x[0].localeCompare(y[0])).map(([name, t]) => `${name} (${t.elements}, ${t.why})`).join('; ') || 'none'}.`,
    ].join('\n'));
    if (process.env['PRINT_LACKING'] !== undefined) {
      console.log([
        `parts with no row: ${found.parts.size} (elements, screens, part)`, ...lines(found.parts),
        `states of a part with a row, no part named for the state: ${found.states.size} (elements, screens, part | state)`, ...lines(found.states),
        `states of a part drawn by code: ${found.codedStates.size} (elements, screens, part | state)`, ...lines(found.codedStates),
        `left by the new rule: ${found.left.size} (elements, screens, name, the reader's reason)`, ...lines(found.left),
      ].join('\n'));
    }
  }, patience('kitLackingCount'));
});

describe('the reader of what is drawn (tests/ui/fit/drawn.ts), held to the painter', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  type Node = InstanceType<Pixi['Container']>;
  let pixi: Pixi;
  let paint: Paint;
  let Painter: new (kit: Kit) => InstanceType<Paint['ScreenPainter']>;
  let kit: Kit;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    // A filter asks the canvas how fine its sums are when the first one is made; node has no canvas, and none is asked for more.
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as unknown as ReturnType<ReturnType<typeof pixi.DOMAdapter.get>['createCanvas']> });
    // Every picture of the register stands as loaded: the painter lays each part as it would in the app.
    kit = { register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] };
    // Node has no canvas to measure a word on: the word is made and laid unmeasured, at its room's size.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  /** A carried file, and how far its lists are moved (none: each at its top). */
  interface Seen extends At { scroll?: Record<string, number> }
  /** One carried file as the app composes it in its own window, with `change` done to each of its elements first. */
  const composed = (at: Seen, change?: (el: LayoutElement) => void): Composed => {
    const file = structuredClone(layoutsOf(at.screen).find((held) => held.name === at.name)!.file) as LayoutFile;
    const each = (elements: readonly LayoutElement[]): void => { for (const el of elements) { change?.(el); each(el.children ?? []); } };
    each(file.elements);
    const family = file.shape as Family;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    return compose(file, layoutWindow(win), {
      overScene: false, words, nameOf, deviceScale: win.deviceScale, ...(at.scroll === undefined ? {} : { scroll: at.scroll }),
      cut: (part: string): boolean => register.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(register, piece, rect),
    });
  };

  /** Everything the painter laid for a composed file, the holders' own things after them. */
  const laid = (made: Composed): { all: Node[]; done: () => void } => {
    const painter = new Painter(kit);
    painter.show(made, null, null);
    const all: Node[] = [];
    const into = (node: Node): void => { all.push(node); for (const kid of node.children) into(kid as Node); };
    into(painter.root);
    return { all, done: () => painter.destroy() };
  };

  type Call = { action: string; data: { style: { alpha: number } } };
  /** The fills and the strokes that carry ink, on the Graphics the painter names with the part: paint from a row's drawer. */
  const inkOf = (all: readonly Node[], part: string): number =>
    all.filter((node) => node instanceof pixi.Graphics && node.label === part)
      .reduce((n, g) => n + (g as unknown as { context: { instructions: Call[] } }).context.instructions.filter((call) => (call.action === 'fill' || call.action === 'stroke') && call.data.style.alpha > 0).length, 0);

  const COLS = 5; // a colour matrix is four rows of five (src/ui/state-look.ts `Look`)
  const ALPHA_OF_ALPHA = 3 * COLS + 3; // how much of its own alpha a picture keeps
  const moves = (matrix: readonly number[]): boolean => matrix.some((v, i) => v !== (i % COLS === Math.floor(i / COLS) ? 1 : 0));
  const filtersOf = (node: Node): unknown[] => (Array.isArray(node.filters) ? node.filters : node.filters == null ? [] : [node.filters]);
  /**
   * What the painter lays for a part in a state beside the part itself: the holders named with the part and the
   * state whose filter moves a colour, and the copies named a glow whose filter leaves them some alpha.
   */
  const treatmentOf = (all: readonly Node[], part: string, state: string): number => {
    const matrices = (node: Node): number[][] => filtersOf(node).flatMap((f) => (f instanceof pixi.ColorMatrixFilter ? [[...f.matrix]] : []));
    const holders = all.filter((node) => node.label === `${part}:${state}` && matrices(node).some(moves));
    const glows = all.filter((node) => node.label === `${part}:glow` && matrices(node).some((m) => m[ALPHA_OF_ALPHA]! > 0));
    return holders.length + glows.length;
  };

  const itemsOf = (made: Composed, part: string, state?: string): { piece: Piece; rect: Rect }[] =>
    made.items.flatMap((item) => (item.kind !== 'text' && item.piece !== undefined && item.piece.part === part && (state === undefined || item.piece.state === state) ? [{ piece: item.piece, rect: item.rect }] : []));
  /**
   * The first carried file that lays the part in sight: as it opens, else with one of its lists moved a window's
   * height at a time (a row of a list may lie under its window's foot). The first file as it opens where none does.
   */
  const inSight = (files: readonly At[], part: string, state?: string): Seen => {
    for (const file of files) if (itemsOf(composed(file), part, state).length > 0) return file;
    for (const file of files) {
      for (const list of composed(file).scrolls) {
        for (let moved = Math.min(list.rect.height, list.over); moved <= list.over; moved = moved < list.over ? Math.min(moved + list.rect.height, list.over) : list.over + 1) {
          const seen: Seen = { ...file, scroll: { [list.name]: moved } };
          if (itemsOf(composed(seen), part, state).length > 0) return seen;
        }
      }
    }
    return files[0]!;
  };
  const said = (made: Composed, part: string, state: string | undefined, of: (v: ReturnType<typeof drawnOf>) => Verdict | null): Verdict[] =>
    itemsOf(made, part, state).map(({ piece, rect }) => of(drawnOf(register, piece, rect))).filter((v): v is Verdict => v !== null);

  it('(1) a part with no row: the reader calls it drawn by code where the painter lays ink from the row of that name, and nowhere else', () => {
    const found = measure();
    const out: string[] = [];
    for (const [part, tally] of found.parts) {
      const at = inSight(tally.files, part);
      const made = composed(at);
      const { all, done } = laid(made);
      const ink = inkOf(all, part);
      done();
      const verdicts = said(made, part, undefined, (v) => v.part);
      expect(verdicts.length, `${part}: ${at.screen}/${at.name} composes no item of the part`).toBeGreaterThan(0);
      const drawn = verdicts.some((v) => v.drawn);
      expect(drawn, `${part} in ${at.screen}/${at.name}: the painter lays ${ink} fills and strokes with ink on a drawing named ${part}; the reader says ${verdicts[0]!.how}`).toBe(ink > 0);
      // A part the reader calls drawn by code is one of `by_code`: the row is where the drawer's numbers come from.
      if (drawn) expect(register.by_code?.[part], part).toBeDefined();
      out.push(`${part}: ${ink} with ink, ${verdicts[0]!.how} (${at.screen}/${at.name})`);
    }
    expect(found.parts.size).toBeGreaterThan(0);
    if (process.env['PRINT_LACKING'] !== undefined) console.log(`kit_lacking (1), the painter's draw calls: ${out.join('; ')}`);
  }, patience('kitLackingByCode'));

  it('(2) a state with no part named for it: the reader calls it drawn where the painter lays for it what it does not lay for the plain part, and nowhere else', () => {
    const found = measure();
    const out: string[] = [];
    for (const [name, tally] of [...found.states, ...found.codedStates]) {
      const [part, state] = name.split(SEP) as [string, string];
      const at = inSight(tally.files, part, state);
      const made = composed(at);
      // The same file with this state taken off the part: the part's plain state.
      const plain = composed(at, (el) => { if (el.part === part && el.state === state) delete el.state; });
      const [inState, asPlain] = [laid(made), laid(plain)];
      const more = treatmentOf(inState.all, part, state) - treatmentOf(asPlain.all, part, state);
      inState.done();
      asPlain.done();
      const verdicts = said(made, part, state, (v) => v.state);
      expect(verdicts.length, `${name}: ${at.screen}/${at.name} composes no item of the part in the state`).toBeGreaterThan(0);
      const drawn = verdicts.some((v) => v.drawn);
      expect(drawn, `${name} in ${at.screen}/${at.name}: the painter lays ${more} things for the state that it does not lay for the plain part; the reader says ${verdicts[0]!.how}`).toBe(more > 0);
      out.push(`${name}: ${more} more than plain, ${verdicts[0]!.how} (${at.screen}/${at.name})`);
    }
    expect(found.states.size).toBeGreaterThan(0);
    if (process.env['PRINT_LACKING'] !== undefined) console.log(`kit_lacking (2), the painter's draw calls: ${out.join('; ')}`);
  }, patience('kitLackingByState'));
});
