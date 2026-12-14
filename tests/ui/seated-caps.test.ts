// (iv) A MARKED WORD ON A SEATED PLATE STANDS BY ITS CAPITALS TOO (the lead's order of Dec 6, 2026, 4:25 AM MT:
// "(iv) UPGRADES on the sideways phone moves as the upright one did", and of 4:47 AM: "with a red that runs the
// painter's real word"). A plate with a seat (src/ui/seat.ts: the socket at its left end, the rule after it, the
// word after the rule) has its word laid by the painter's `after`, which set it by its LINE whatever the
// composer's mark said: so RIDE and UPGRADES of one menu stood on two rules of two windows.
// WHAT IS RUN: the painter's REAL `word`, `seated` and `after` (src/ui/paint.ts), on every carried file of the
// screens whose buttons carry the seat's note, in the windows the files are drawn for.
// THE DOOR THAT GIVES NODE THE WORD: Node has no canvas, so the painter's two askers are given a MADE PEN: the
// one PixiJS measures a word with (`DOMAdapter`'s `createCanvas`, read by `CanvasTextMetrics`) and the one the
// painter asks the face's line of (`document.createElement('canvas')`, src/ui/paint.ts `faceOf`). The pen tells
// the face's own line over and under its baseline (src/ui/face-ink.json `rise`, `fall`) and a made width, the
// same for every letter: the test judges up and down only, and a word's row does not hang on its width.
// WHAT IS JUDGED: a word the composer marks (`caps`) that the painter lays after a seat's rule is drawn on the
// row the painter's own `word` gives the same word in the same room (the capitals' middle at the box's middle,
// less its `lift`). No word and no number of the game is typed.
import './fit/limit-files';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { COMMITTED, wellOf, type Piece } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { HAIR_PX, seatIn, seatOf, type SeatOf } from '../../src/ui/seat';
import { tallOn } from './seat-tall';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders, type Held } from './fit/walk';

/** The limit of the test, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): the files of four screens are composed and painted. */
const SEATED_MS = 240_000;
/** The made pen's width of a letter, as a share of the word's size: made up, the same for every letter; no number of the game. */
const MADE_ADVANCE = 0.5;
/** How many faults a red test shows of all it found. */
const SHOWN = 8;
const HALF = 2;

/** The note of a plate whose icon has no seat (as tests/ui/seat-moments.test.ts finds the seat's screens: none typed). */
const NOTE = /STAND-IN on `([^`]+)`: the icon `([^`]+)` has no seat at the plate's left end with a rule after it/;
const all: Held[] = screenFolders().flatMap((folder) => layoutsOf(folder));
const screens = new Set(all.filter((held) => everyElement(held.file).some(({ el }) => NOTE.test((el as unknown as { note?: string }).note ?? ''))).map((held) => held.screen));
const walked: Held[] = all.filter((held) => screens.has(held.screen));

const face = ink as unknown as { rise: number; fall: number };
/** A pen that measures: the size is read from the font it is told, the line from the face's own table. */
function pen(): unknown {
  let font = '';
  const size = (): number => Number(/([\d.]+)px/.exec(font)?.[1] ?? 0);
  return {
    get font() { return font; },
    set font(told: string) { font = told; },
    letterSpacing: '0px',
    textLetterSpacing: '0px',
    // A word's ramp is painted on a canvas of its own (PixiJS's gradient fill): nothing is painted here.
    fillStyle: '',
    createLinearGradient: () => ({ addColorStop: () => undefined }),
    fillRect: () => undefined,
    clearRect: () => undefined,
    measureText: (text: string) => {
      const width = [...text].length * size() * MADE_ADVANCE;
      const rise = face.rise * size();
      const fall = face.fall * size();
      return { width, actualBoundingBoxLeft: 0, actualBoundingBoxRight: width, actualBoundingBoxAscent: rise, actualBoundingBoxDescent: fall, fontBoundingBoxAscent: rise, fontBoundingBoxDescent: fall };
    },
  };
}
const canvas = (): unknown => ({ getContext: () => pen(), width: 0, height: 0 });

const right = (r: Rect): number => r.x + r.width;
const bottom = (r: Rect): number => r.y + r.height;
const holds = (outer: Rect, inner: Rect): boolean => { const x = inner.x + inner.width / HALF; const y = inner.y + inner.height / HALF; return x >= outer.x && x <= right(outer) && y >= outer.y && y <= bottom(outer); };
type Word = Item & { kind: 'text' };

describe('(iv) a marked word on a seated plate stands by its capitals, as it does on a plate with no seat', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let Painter: new (kit: Kit) => InstanceType<Paint['ScreenPainter']> & { wordOf(item: Word): { x: number; y: number } };
  const had = Object.getOwnPropertyDescriptor(globalThis, 'document');

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    // The door: the pen PixiJS measures a word with, and the one the painter asks the face's line of.
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => canvas(), getCanvasRenderingContext2D: () => ({ prototype: {} }) } as unknown as ReturnType<typeof pixi.DOMAdapter.get>);
    Object.defineProperty(globalThis, 'document', { value: { createElement: () => canvas() }, configurable: true });
    Painter = class extends paint.ScreenPainter {
      /** The painter's own word, in the room it is given. */
      wordOf(item: Word): { x: number; y: number } { const made = this.word(item); return { x: made.x, y: made.y }; }
    } as unknown as typeof Painter;
  });
  afterAll(() => {
    if (had !== undefined) Object.defineProperty(globalThis, 'document', had);
    else delete (globalThis as { document?: unknown }).document;
  });

  const kitOf = (): Kit => ({ register: COMMITTED, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  type Node = { label: string; x: number; y: number; children?: Node[] };
  const isA = (node: Node, kind: unknown): boolean => (node as { constructor: unknown }).constructor === kind;
  const textsOf = (node: Node, into: Node[] = []): Node[] => {
    for (const kid of node.children ?? []) { if (isA(kid, pixi.Text)) into.push(kid); else if (!isA(kid, pixi.Sprite) && !isA(kid, pixi.Graphics)) textsOf(kid, into); }
    return into;
  };
  /** One carried file as the app composes it in its family's own window. */
  function composed(held: Held): Composed {
    const family = held.file.shape as Family;
    const ref = referenceSize(family);
    const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
    return compose(held.file as LayoutFile, layoutWindow(win), {
      overScene: false, words, nameOf, deviceScale: win.deviceScale,
      cut: (part: string): boolean => COMMITTED.parts[part] !== undefined,
      well: (piece: Piece, rect: Rect): Rect => wellOf(COMMITTED, piece, rect),
    });
  }
  /** The seat's plate of a word: the last thing drawn before it that holds its middle, where that is a plate of the seat's (the painter's own rule). */
  const plateOf = (items: readonly Item[], at: number, of: SeatOf): Exclude<Item, { kind: 'text' }> | null => {
    for (let i = at - 1; i >= 0; i -= 1) {
      const one = items[i]!;
      if (one.kind !== 'text' && holds(one.rect, items[at]!.rect)) return one.piece !== undefined && of.seat.on.includes(one.piece.part) ? one : null;
    }
    return null;
  };

  it('every marked word the painter lays after a seat\'s rule is drawn on the row its capitals give it', () => {
    const of = seatOf(COMMITTED);
    expect(of, 'the kit holds a seat').not.toBeNull();
    const faults: string[] = [];
    const judged = new Map<string, number>();
    for (const held of walked) {
      const name = `${held.screen}/${held.name}`;
      const made = composed(held);
      const items = made.items;
      const painter = new Painter(kitOf());
      painter.show(made, null, null);
      const drawn = textsOf(painter.root as unknown as Node);
      const sockets = new Set<Item>();
      items.forEach((item, i) => { if (item.kind === 'text' && item.icon !== undefined && item.icon.side === 'left' && of!.seat.icons.includes(item.icon.piece.part)) { const plate = plateOf(items, i, of!); if (plate !== null) sockets.add(plate); } });
      items.forEach((item, i) => {
        if (item.kind !== 'text' || item.caps !== true) return;
        const plate = plateOf(items, i, of!);
        if (plate === null || !sockets.has(plate)) return;
        const from = seatIn(plate.rect, of!, HAIR_PX, tallOn(items, plate, of!)).from;
        const label = paint.wordLabel(item, paint.STAND_IN_FACE);
        const mine = drawn.filter((node) => node.label === label && node.y >= plate.rect.y && node.y <= bottom(plate.rect) && node.x >= plate.rect.x && node.x <= right(plate.rect));
        if (mine.length !== 1) { faults.push(`${name}: "${item.text}": ${mine.length} such words drawn on its plate`); return; }
        const want = painter.wordOf({ ...item, icon: undefined, rect: { ...item.rect, x: from, width: Math.max(0, right(item.rect) - from) } } as Word);
        judged.set(held.file.shape, (judged.get(held.file.shape) ?? 0) + 1);
        if (mine[0]!.y !== want.y) faults.push(`${name}: "${item.text}" on a seated ${plate.piece!.part}: drawn at y ${mine[0]!.y}, by its capitals ${want.y}`);
      });
      painter.destroy();
    }
    console.log(`seated-caps: marked words after a seat's rule, by window: ${[...judged.entries()].sort().map(([shape, count]) => `${shape} ${count}`).join(', ') || 'none'}; ${walked.length} files of ${[...screens].sort().join(', ')}`);
    expect(judged.size).toBeGreaterThan(0);
    expect({ count: faults.length, first: faults.slice(0, SHOWN) }).toEqual({ count: 0, first: [] });
  }, SEATED_MS);

  // A WORD THE COMPOSER DOES NOT MARK STANDS ON ITS LINE AFTER A SEAT'S RULE AS IT DOES ON A PLATE WITH NO SEAT (row O2130, the third piece: the Main Menu's button of two
  // lines). The painter's `word` puts a line's baseline on a whole POINT of the layout (src/ui/paint.ts `wordPlace`), and the composer lays two words of one button as a block
  // by that line (src/ui/strip-words.ts `lineBase`, the clause of `STACK_PLATES`). After a seat's rule the painter's `after` put the canvas on a whole PIXEL instead, so on a
  // window of 2 or 3 px a point a line stood a pixel off the line the block was reckoned by: MEASURED on the built page of 20e698f7a, iPad, "LEVEL SELECT" over "Borderland
  // Keep \u2022 Level N" a pixel higher than reckoned and so 2.3 px (Text 125, Text 150 on button.second2) and 2.5 px (Text 150 on button.gold) over the middle of its plate.
  it('every word of one line the composer does not mark, laid after a seat\'s rule, is drawn on the row the painter\'s own word gives it: its baseline on a whole point', () => {
    const of = seatOf(COMMITTED);
    expect(of, 'the kit holds a seat').not.toBeNull();
    const faults: string[] = [];
    const judged = new Map<string, number>();
    const by = new Map<string, number>();
    for (const held of walked) {
      const name = `${held.screen}/${held.name}`;
      const made = composed(held);
      const items = made.items;
      const painter = new Painter(kitOf());
      painter.show(made, null, null);
      const drawn = textsOf(painter.root as unknown as Node);
      const sockets = new Set<Item>();
      items.forEach((item, i) => { if (item.kind === 'text' && item.icon !== undefined && item.icon.side === 'left' && of!.seat.icons.includes(item.icon.piece.part)) { const plate = plateOf(items, i, of!); if (plate !== null) sockets.add(plate); } });
      items.forEach((item, i) => {
        if (item.kind !== 'text' || item.caps === true || item.lines !== 1 || (item.icon !== undefined && !of!.seat.icons.includes(item.icon.piece.part))) return;
        const plate = plateOf(items, i, of!);
        if (plate === null || !sockets.has(plate)) return;
        const from = seatIn(plate.rect, of!, HAIR_PX, tallOn(items, plate, of!)).from;
        const label = paint.wordLabel(item, paint.STAND_IN_FACE);
        // A line's canvas begins over its letters: on a plate too short for two lines (the larger text sizes) the upper line's canvas begins over the plate's top, by less than the word's size.
        const mine = drawn.filter((node) => node.label === label && node.y >= plate.rect.y - item.sizePx && node.y <= bottom(plate.rect) && node.x >= plate.rect.x && node.x <= right(plate.rect));
        if (mine.length !== 1) { faults.push(`${name}: "${item.text}": ${mine.length} such words drawn on its plate`); return; }
        const want = painter.wordOf({ ...item, icon: undefined, rect: { ...item.rect, x: from, width: Math.max(0, right(item.rect) - from) } } as Word);
        judged.set(held.file.shape, (judged.get(held.file.shape) ?? 0) + 1);
        if (mine[0]!.y === want.y) return;
        faults.push(`${name}: "${item.text}" on a seated ${plate.piece!.part}: drawn at y ${mine[0]!.y}, on its line ${want.y}`);
        by.set(`${held.file.shape} ${mine[0]!.y - want.y} px`, (by.get(`${held.file.shape} ${mine[0]!.y - want.y} px`) ?? 0) + 1);
      });
      painter.destroy();
    }
    console.log(`seated-caps: words of one line with no mark after a seat's rule, by window: ${[...judged.entries()].sort().map(([shape, count]) => `${shape} ${count}`).join(', ') || 'none'}; off their line: ${faults.length}${by.size === 0 ? '' : ` (${[...by.entries()].sort().map(([k, n]) => `${k}: ${n}`).join(', ')})`}`);
    expect(judged.size).toBeGreaterThan(0);
    expect({ count: faults.length, first: faults.slice(0, SHOWN) }).toEqual({ count: 0, first: [] });
  }, SEATED_MS);
});
