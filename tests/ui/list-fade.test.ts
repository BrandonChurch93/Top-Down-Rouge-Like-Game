// A LIST THAT SCROLLS ENDS SOFT WHERE ITS WINDOW CUTS A THING OF IT (row O1740 of work/OWED.md; the lead's ruling
// of Dec 6, 2026, 4:21 AM MT, as the row holds it: "a list that scrolls may be cut by its window, but NOT by a hard
// line through a picture or a button: a soft fade over the last 24 px at a cut edge"; and of 4:27 AM MT: "a rule
// of the painter, drawn by code", the kit naming the length: public/assets/ui/kit/register.json `list_fade.pt`,
// pipeline/art/ui_kit.mjs LIST_FADE, tests/world/kit/ui_kit.fade.test.ts).
//
// Three hands, each held here:
//   1. THE READER (src/ui/kit-register.ts `readRegister`; the third screens helper's file, his YES by mail of
//      2:33 AM MT, Dec 10, 2026): the register the game reads carries the kit's own length; a register without
//      the word reads as before; a length that is no number, or not over 0, is no word (never 0 px).
//   2. THE COMPOSER (src/ui/compose.ts, `Item.ends`): each thing a list that scrolls keeps is told the list's
//      window, the px of a layout unit there, and which of the window's two edges cuts a thing of the list (a
//      thing drawn a pixel or more on both sides of the edge). The list's own bar is told nothing; a list that
//      does not scroll tells nothing; a window whose file lays a band of its own over its foot (`<name> fade`,
//      compose.ts `FADE_OF`) tells nothing. It measures nothing by it: the controls are as they were.
//   3. THE PAINTER (src/ui/paint.ts, `endBands`, `Ended`): one mask a list, the kit's length at each cut edge
//      in a straight ramp, nothing laid over the ground; with a kit that names no length, the hard cut of before.
//
// The made-up boxes are this file's own; the length is READ from the carried register, never typed. What the
// walk of the carried files found is printed, not typed. No number of the game is typed here.
import './fit/limit-files';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, FADE_OF } from '../../src/ui/compose';
import type { Composed, Item, Scroll } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { NO_KIT, readRegister } from '../../src/ui/kit-register';
import type { KitRegister } from '../../src/ui/kit-register';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composedOf } from './binders/g2-kit';
import { READS_FILES_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** This test's own time limit: it reads every carried file from the disk and composes each three times. */
const LIST_FADE_MS = READS_FILES_MS;
/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;
const HALF = 2;

/** What the composer tells of a list's soft ends (src/ui/compose.ts `SoftEnds`), read loosely so that this file is red by its expects and not by its types. */
interface Ends { rect: Rect; unit: number; top: boolean; bottom: boolean }
const endsOf = (item: Item): Ends | undefined => (item as unknown as { ends?: Ends }).ends;

/** The register as the kit's builder wrote it, and as the game reads it. */
const RAW = JSON.parse(readFileSync(new URL('../../public/assets/ui/kit/register.json', import.meta.url), 'utf8')) as { list_fade?: { pt?: unknown } } & Record<string, unknown>;
const lengthOf = (register: KitRegister): number | undefined => (register as unknown as { list_fade?: { pt: number } }).list_fade?.pt;
const READ = readRegister(RAW).register;

function composedIn(file: LayoutFile, scroll: Record<string, number> = {}): { out: Composed; pxPerUnit: number } {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  return { out: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll }), pxPerUnit: lay.pxPerUnit };
}

/** A made-up list: a window `ROWS_SEEN` rows and all but a `SLICE` of one more high, over `ROWS` rows, each a button with a word; boxes of this file's own. */
const ROW_H = 40;
const GAP = 10;
const ROWS = 8;
const ROWS_SEEN = 3;
/** A quarter of a row: what the window's foot hides of the row it cuts at rest. */
const SLICE = ROW_H / HALF / HALF;
const LIST_BOX: [number, number, number, number] = [20, 30, 200, ROWS_SEEN * (ROW_H + GAP) + ROW_H - SLICE];
/** A role that takes a press, read from a carried file (the Remap list's binding plate): none is typed here. */
const PRESSED_ROLE = everyElement(layoutsOf('remap_keys')[0]!.file).find(({ el, outer }) => el.role !== undefined && el.part !== undefined && outer.some((o) => o.clip === 'y'))!.el.role!;
const rowsOf = (n: number): LayoutElement[] => Array.from({ length: n }, (_, i) => ({ name: `row ${i}`, role: PRESSED_ROLE, box: [0, i * (ROW_H + GAP), LIST_BOX[2] - GAP - GAP, ROW_H], fill: '#223344', stroke: '#ffffff', stroke_w: 1, text: `Row ${i}`, color: '#ffffff', size: 14 }) as unknown as LayoutElement);
const listOf = (n: number, more: LayoutElement[] = []): LayoutFile => {
  const shape = (layoutsOf(screenFolders()[0]!)[0]!.file as LayoutFile).shape;
  return { screen: 'made up', screen_id: 'made_up', shape, text_scale: 1, elements: [{ name: 'ground', box: [0, 0, LIST_BOX[0] + LIST_BOX[2], LIST_BOX[1] + LIST_BOX[3]], fill: '#000000' }, { name: 'list', box: LIST_BOX, clip: 'y', children: rowsOf(n) }, ...more] } as unknown as LayoutFile;
};
const listOn = (out: Composed): Scroll | undefined => out.scrolls.find((sc) => sc.name === 'list');
const toldOn = (out: Composed): Ends[] => [...new Set(out.items.map(endsOf).filter((e): e is Ends => e !== undefined))];

describe('the reader carries the kit\'s length of a cut list\'s soft end (O1740; src/ui/kit-register.ts readRegister)', () => {
  it('the register the game reads names the length the kit\'s builder wrote; one without the word reads as before; a length that is no number over 0 is no word', () => {
    const written = RAW.list_fade?.pt;
    expect(typeof written, 'public/assets/ui/kit/register.json names `list_fade.pt`').toBe('number');
    expect(written as number).toBeGreaterThan(0);
    expect(lengthOf(READ), 'readRegister drops the kit\'s `list_fade`').toBe(written);
    // Without the word: the same register as before it, and no key of it.
    const { list_fade: _left, ...without } = RAW;
    const before = readRegister(without);
    expect('list_fade' in before.register).toBe(false);
    expect(before.register.parts).toEqual(READ.parts);
    expect(before.faults).toEqual(readRegister(RAW).faults);
    expect('list_fade' in NO_KIT).toBe(false);
    // No number, or not over 0: no word, and never 0 px.
    for (const ill of [0, -(written as number), Number.NaN, Number.POSITIVE_INFINITY, String(written), null, [written], {}]) {
      const read = readRegister({ ...without, list_fade: { pt: ill } }).register;
      expect('list_fade' in read, `a length of ${JSON.stringify(ill)}`).toBe(false);
    }
    for (const ill of [written, 'soft', null, []]) expect('list_fade' in readRegister({ ...without, list_fade: ill }).register, `the word as ${JSON.stringify(ill)}`).toBe(false);
  }, LIST_FADE_MS);
});

describe('the composer tells the soft ends of a list that scrolls (O1740; src/ui/compose.ts Item.ends)', () => {
  it('a made-up list: its foot alone at rest, both edges when both cut a row, its top alone at its end; where an edge falls between two rows it cuts nothing and is told so; a list that is whole tells nothing', () => {
    const file = listOf(ROWS);
    const rest = composedIn(file);
    const sc = listOn(rest.out);
    expect(sc, 'the made-up list scrolls').toBeDefined();
    const unit = sc!.rect.width / LIST_BOX[2];
    const at = (px: number): Ends[] => toldOn(composedIn(file, { list: px }).out);
    // At rest: the window's foot stands in the middle of a row.
    const [first, ...others] = toldOn(rest.out);
    expect(others, 'one soft end a list').toEqual([]);
    expect(first, 'the list at rest tells no soft end').toBeDefined();
    expect([first!.top, first!.bottom]).toEqual([false, true]);
    expect(first!.rect).toEqual(sc!.rect);
    expect(first!.unit).toBeCloseTo(unit);
    // Moved by the slice the foot hid: the top cuts the first row, the foot stands on a row's end (a gap under it): the top alone.
    const slice = at(SLICE * unit)[0]!;
    expect([slice.top, slice.bottom]).toEqual([true, false]);
    // Moved half as far: both edges cut a row.
    const less = at(SLICE / HALF * unit)[0]!;
    expect([less.top, less.bottom]).toEqual([true, true]);
    // Moved a whole row and its gap: the window stands as at rest, a row lower.
    const row = at((ROW_H + GAP) * unit)[0]!;
    expect([row.top, row.bottom]).toEqual([false, true]);
    // At its end: nothing lies under the foot.
    const end = at(sc!.over)[0]!;
    expect(end.bottom).toBe(false);
    expect(end.top).toBe(true);
    // A list that is whole in its window is cut nowhere.
    const whole = composedIn(listOf(ROWS_SEEN));
    expect(listOn(whole.out)).toBeUndefined();
    expect(toldOn(whole.out)).toEqual([]);
  }, LIST_FADE_MS);

  it('a made-up list: every thing of the list is told and nothing else is, the list\'s own bar least of all; the controls are as the window cuts them (the soft end takes no press and gives none)', () => {
    const { out } = composedIn(listOf(ROWS));
    const sc = listOn(out)!;
    const told = out.items.filter((item) => endsOf(item) !== undefined);
    const bare = out.items.filter((item) => endsOf(item) === undefined);
    expect(told.length).toBeGreaterThan(0);
    // The rows' words in sight are all told; the ground under the list is not.
    const rowWords = out.items.filter((item) => item.kind === 'text' && item.text.startsWith('Row '));
    expect(rowWords.length).toBeGreaterThan(ROWS_SEEN);
    for (const word of rowWords) expect(endsOf(word), word.kind === 'text' ? word.text : '').toBeDefined();
    // The bar: a track as high as the window and a thumb, by the rule, at the box's right edge; neither is told.
    expect(sc.bar).toBeDefined();
    const same = (a: Rect, b: Rect): boolean => Math.abs(a.x - b.x) < NEAR && Math.abs(a.y - b.y) < NEAR && Math.abs(a.width - b.width) < NEAR && Math.abs(a.height - b.height) < NEAR;
    for (const part of [sc.bar!, sc.thumb!]) {
      const pills = out.items.filter((item) => item.kind === 'rect' && same(item.rect, part));
      expect(pills.length).toBeGreaterThan(0);
      for (const pill of pills) expect(bare).toContain(pill);
    }
    // Nothing outside the window is told.
    for (const item of told) expect(item.rect.x + item.rect.width).toBeLessThanOrEqual(sc.rect.x + sc.rect.width + NEAR);
    // The row the foot cuts is pressed on the part of it in sight, to the window's edge and no less (game-plan/rulings/LR515.md l.17, (f)).
    const cutRow = out.controls.find((c) => c.name === `row ${ROWS_SEEN}`)!;
    expect(cutRow, `the controls are ${out.controls.map((c) => c.name).join(', ')}`).toBeDefined();
    expect(cutRow.stop?.bottom).toBeCloseTo(sc.rect.y + sc.rect.height);
    expect(cutRow.drawn.y + cutRow.drawn.height).toBeCloseTo(sc.rect.y + sc.rect.height);
    expect(cutRow.enabled).toBe(true);
  }, LIST_FADE_MS);

  it('PICK held: a window whose file lays a band of its own over its foot (`<name> fade`) tells no soft end, so no edge is softened twice', () => {
    const band = { name: `list${FADE_OF}`, box: [LIST_BOX[0], LIST_BOX[1] + LIST_BOX[3] - GAP, LIST_BOX[2], GAP], fill: '#000000' } as unknown as LayoutElement;
    const { out } = composedIn(listOf(ROWS, [band]));
    expect(listOn(out), 'the list with its own band scrolls').toBeDefined();
    expect(toldOn(out)).toEqual([]);
    // The same list without the band is told (so the clause above is not green by an empty list).
    expect(toldOn(composedIn(listOf(ROWS)).out).length).toBe(1);
  }, LIST_FADE_MS);

  it('in every carried file, at rest, moved half its way and at its end: no word, kit part or edged plate that a list\'s window cuts at an edge is left without that edge\'s soft end; the bar is told nothing; a soft end is told by the list\'s own window and unit', () => {
    const hard: string[] = [];
    const screens: Record<string, number> = {};
    let files = 0, lists = 0, cutThings = 0, feet = 0, tops = 0, none = 0;
    for (const screen of screenFolders()) for (const held of layoutsOf(screen)) {
      const els = new Map(everyElement(held.file).filter(({ el }) => el.clip === 'y').map(({ el }) => [el.name, el]));
      if (els.size === 0) continue;
      const rest = composedOf(held.file);
      const mine = rest.scrolls.filter((sc) => sc.place !== true && els.has(sc.name));
      if (mine.length === 0) continue;
      files += 1;
      screens[screen] = (screens[screen] ?? 0) + 1;
      for (const [share, name] of [[0, 'at rest'], [1 / HALF, 'moved half its way'], [1, 'at its end']] as const) {
        const out = share === 0 ? rest : composedOf(held.file, held.file.elements, { scroll: Object.fromEntries(mine.map((sc) => [sc.name, sc.over * share])) });
        for (const sc of out.scrolls.filter((s) => s.place !== true && els.has(s.name))) {
          const who = `${screen}/${held.name} "${sc.name}", ${name}`;
          if (share === 0) lists += 1;
          const [edgeTop, edgeFoot] = [sc.rect.y, sc.rect.y + sc.rect.height];
          const el = els.get(sc.name)!;
          const unit = sc.rect.width / el.box![2]!;
          const of = out.items.filter((item) => { const e = endsOf(item); return e !== undefined && Math.abs(e.rect.y - sc.rect.y) < NEAR && Math.abs(e.rect.x - sc.rect.x) < NEAR; });
          const told = of.length === 0 ? undefined : endsOf(of[0]!);
          if (told !== undefined) {
            if (Math.abs(told.unit - unit) > NEAR || Math.abs(told.rect.height - sc.rect.height) > NEAR || Math.abs(told.rect.width - sc.rect.width) > NEAR) hard.push(`${who}: its soft end is told by another window or unit (${told.unit} for ${unit})`);
            if (told.bottom) feet += 1;
            if (told.top) tops += 1;
            if (share === 1 && told.bottom) hard.push(`${who}: a soft foot is told where nothing lies under the window`);
          } else none += 1;
          // The things the window itself cuts: those that carry the part of them in sight, ended at the window's edge, and reach a pixel past it.
          for (const item of out.items) {
            const clip = item.clip;
            if (clip === undefined || clip.x < sc.rect.x - NEAR || clip.x + clip.width > sc.rect.x + sc.rect.width + NEAR) continue;
            const atFoot = Math.abs(clip.y + clip.height - edgeFoot) < NEAR && item.rect.y + item.rect.height >= edgeFoot + 1 && item.rect.y <= edgeFoot - 1;
            const atTop = Math.abs(clip.y - edgeTop) < NEAR && item.rect.y <= edgeTop - 1 && item.rect.y + item.rect.height >= edgeTop + 1;
            if (!atFoot && !atTop) continue;
            cutThings += 1;
            const e = endsOf(item);
            const what = item.kind === 'text' ? `the word "${item.text}"` : `a ${item.kind}${item.kind === 'rect' && item.piece !== undefined ? ` of the part ${item.piece.part}` : ''}`;
            if (e === undefined) { hard.push(`${who}: ${what} is cut hard at the window's ${atFoot ? 'foot' : 'top'} (told no soft end)`); continue; }
            if (atFoot && !e.bottom) hard.push(`${who}: ${what} is cut at the foot and its list tells no soft foot`);
            if (atTop && !e.top) hard.push(`${who}: ${what} is cut at the top and its list tells no soft top`);
          }
          // The bar by rule is no thing of the list.
          for (const part of [sc.bar, sc.thumb]) {
            if (part === undefined) continue;
            for (const item of out.items) if (item.kind === 'rect' && item.piece === undefined && Math.abs(item.rect.x - part.x) < NEAR && Math.abs(item.rect.y - part.y) < NEAR && Math.abs(item.rect.width - part.width) < NEAR && Math.abs(item.rect.height - part.height) < NEAR && endsOf(item) !== undefined) hard.push(`${who}: the list's bar is told a soft end`);
          }
        }
      }
    }
    console.log(`list-fade: ${files} carried files hold a list that scrolls (${Object.entries(screens).map(([k, n]) => `${k} ${n}`).join(', ')}), ${lists} lists; over the three places of each, ${cutThings} words, parts and edged plates are cut by a list's window, ${feet} soft feet and ${tops} soft tops are told, ${none} times a list tells none; ${hard.length} lines off`);
    expect(files).toBeGreaterThan(0);
    expect(cutThings).toBeGreaterThan(0);
    expect(hard.slice(0, 40), `${hard.length} lines off`).toEqual([]);
  }, LIST_FADE_MS);
});

describe('the painter lays the soft ends of a list by the kit\'s length (O1740; src/ui/paint.ts endBands, Ended)', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  interface Band { rect: Rect; from: number; to: number; down?: boolean }
  /** The painter's two words of this row, read loosely so that this file is red by its expects and not by its types. */
  interface Mine { endBands?: (ends: Ends, length: number, left: number, width: number) => Band[]; Ended?: new (...args: never[]) => unknown }
  interface Holder { ends: Ends; bands: Band[]; ramp: InstanceType<Pixi['Container']>; by: InstanceType<Pixi['AlphaMask']>; children: unknown[]; destroyed: boolean }
  let pixi: Pixi;
  let paint: Paint;
  let mine: Mine;
  let Painter: new (kit: Kit) => InstanceType<Paint['ScreenPainter']>;
  const kitOf = (register: KitRegister): Kit => ({ register, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [] });

  const BOX: Rect = { x: 100, y: 60, width: 400, height: 300 };
  const UNIT = 3;
  const INK = { color: 0, alpha: 1 };
  const BOTH: Ends = { rect: BOX, unit: UNIT, top: true, bottom: true };
  const FOOT: Ends = { rect: BOX, unit: UNIT, top: false, bottom: true };
  const shape = (rect: Rect, more: Record<string, unknown> = {}): Item => ({ kind: 'rect', rect, fill: INK, stroke: null, strokeW: 1, radius: 0, alpha: 1, ...more }) as unknown as Item;
  const word = (text: string, more: Record<string, unknown> = {}): Item => ({ kind: 'text', rect: { ...BOX, height: BOX.height / HALF }, text, color: INK, sizePx: 20, weight: 700, align: 'left', valign: 'top', lines: 1, lineHeight: 1, alpha: 1, ...more }) as unknown as Item;
  const screen = (items: Item[]): Composed => ({ items, controls: [], scrolls: [] });
  const holders = (painter: InstanceType<Paint['ScreenPainter']>): Holder[] => (mine.Ended === undefined ? [] : painter.root.children.filter((kid) => kid instanceof (mine.Ended as unknown as new () => object)) as unknown as Holder[]);
  const placeOf = (piece: unknown): Rect => {
    if (piece instanceof pixi.Sprite) return { x: piece.x, y: piece.y, width: piece.width, height: piece.height };
    const b = (piece as InstanceType<Pixi['Graphics']>).bounds;
    return { x: b.minX, y: b.minY, width: b.maxX - b.minX, height: b.maxY - b.minY };
  };

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    mine = paint as unknown as Mine;
    // Node has no canvas to measure a word on: the word is made and laid unmeasured; its holder is what is read here.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  }, LIST_FADE_MS);

  it('the bands of a list\'s mask: a ramp down from clear at a cut top, the whole middle, a ramp down to clear at a cut foot, each ramp the length given; an edge that cuts nothing keeps its things whole one length past it; two ramps longer than the window meet in its middle', () => {
    expect(mine.endBands, 'src/ui/paint.ts gives no `endBands`').toBeTypeOf('function');
    const length = lengthOf(READ)! * UNIT;
    const left = BOX.x - length;
    const width = BOX.width + length + length;
    const three = mine.endBands!(BOTH, length, left, width);
    expect(three.map((band) => [band.from, band.to, band.down])).toEqual([[0, 1, true], [1, 1, true], [1, 0, true]]);
    expect(three.map((band) => band.rect.height)).toEqual([length, BOX.height - length - length, length]);
    expect(three.map((band) => band.rect.y)).toEqual([BOX.y, BOX.y + length, BOX.y + BOX.height - length]);
    for (const band of three) expect([band.rect.x, band.rect.width]).toEqual([left, width]);
    // The foot alone: the whole band begins a length over the window's top, where nothing is cut.
    const two = mine.endBands!(FOOT, length, left, width);
    expect(two.map((band) => [band.from, band.to])).toEqual([[1, 1], [1, 0]]);
    expect(two[0]!.rect.y).toBe(BOX.y - length);
    expect(two[1]!.rect.y + two[1]!.rect.height).toBe(BOX.y + BOX.height);
    expect(two[1]!.rect.height).toBe(length);
    // The top alone, the same turned over.
    const top = mine.endBands!({ ...BOTH, bottom: false }, length, left, width);
    expect(top.map((band) => [band.from, band.to])).toEqual([[0, 1], [1, 1]]);
    expect(top[1]!.rect.y + top[1]!.rect.height).toBe(BOX.y + BOX.height + length);
    // Two ramps longer than the window between them meet in its middle.
    const met = mine.endBands!(BOTH, BOX.height, left, width);
    expect(met.map((band) => [band.from, band.to])).toEqual([[0, 1], [1, 0]]);
    expect(met.map((band) => band.rect.height)).toEqual([BOX.height / HALF, BOX.height / HALF]);
  }, LIST_FADE_MS);

  it('with the carried register: the things that follow one another with one list\'s soft ends lie in one holder under one mask of the kit\'s length; a thing told none stands outside; with a kit that names no length, or a list cut at no edge, nothing is held and the cut is as before', () => {
    expect(mine.Ended, 'src/ui/paint.ts gives no `Ended`').toBeTypeOf('function');
    const length = lengthOf(READ)! * UNIT;
    const part: Rect = { x: BOX.x, y: BOX.y + BOX.height - GAP, width: BOX.width, height: GAP };
    const items = [shape(BOX), shape(BOX, { ends: FOOT }), word('one', { ends: FOOT }), word('cut', { ends: FOOT, clip: part }), shape(BOX), word('after')];
    const painter = new Painter(kitOf(READ));
    painter.show(screen(items), null, null);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics, mine.Ended, pixi.Graphics, pixi.Text]);
    const [list, ...more] = holders(painter);
    expect(more).toEqual([]);
    expect(list!.ends).toBe(FOOT);
    expect(list!.children.map((kid) => (kid as object).constructor)).toEqual([pixi.Graphics, pixi.Text, paint.Cut, pixi.Container]);
    expect(list!.children[list!.children.length - 1]).toBe(list!.ramp);
    // The mask is laid by its light and is no part of what is drawn or measured.
    expect(list!.by).toBeInstanceOf(pixi.AlphaMask);
    expect(list!.by.mask).toBe(list!.ramp);
    expect(list!.ramp.includeInBuild).toBe(false);
    expect(list!.ramp.measurable).toBe(false);
    // Its bands: the kit's length at this list's unit, as wide as the things held and the window and a length more at each side.
    expect(list!.bands).toEqual(mine.endBands!(FOOT, length, BOX.x - length, BOX.width + length + length));
    expect(list!.ramp.children.map((piece) => piece.constructor)).toEqual(list!.bands.map((band) => (band.from !== band.to ? pixi.Sprite : pixi.Graphics)));
    expect(list!.ramp.children.map(placeOf)).toEqual(list!.bands.map((band) => band.rect));
    // The ramp runs down: a picture one dot wide, cut from the middle of a dot to the middle of the next under it.
    const ramp = list!.ramp.children[1] as InstanceType<Pixi['Sprite']>;
    expect([ramp.texture.frame.width, ramp.texture.frame.height]).toEqual([1, 1]);
    expect(ramp.texture.source.width).toBe(1);
    expect(ramp.texture.source.height).toBeGreaterThan(1);
    expect(ramp.texture.source.scaleMode).toBe('linear');
    // Both edges cut: the two ramps are the two halves of that one picture.
    const both = new Painter(kitOf(READ));
    both.show(screen(items.map((item) => (endsOf(item) === undefined ? item : ({ ...item, ends: BOTH }) as unknown as Item))), null, null);
    const [rise, , fall] = holders(both)[0]!.ramp.children as unknown as [InstanceType<Pixi['Sprite']>, unknown, InstanceType<Pixi['Sprite']>];
    expect(rise.texture.source).toBe(fall.texture.source);
    expect(fall.texture.frame.y - rise.texture.frame.y).toBe(1);
    // What is laid of the same things with no soft end, and with a kit that names no length: no holder, the same things.
    const kinds = (p: InstanceType<Paint['ScreenPainter']>): unknown[] => paint.laidOf(p.root).map((kid) => [kid.constructor, kid instanceof pixi.Text ? kid.label : '']).filter(([kind]) => kind !== pixi.Graphics);
    const plain = new Painter(kitOf(READ));
    plain.show(screen(items.map((item) => ({ ...item, ends: undefined }) as unknown as Item)), null, null);
    const bare = new Painter(kitOf(NO_KIT));
    bare.show(screen(items), null, null);
    const uncut = new Painter(kitOf(READ));
    uncut.show(screen(items.map((item) => (endsOf(item) === undefined ? item : ({ ...item, ends: { ...FOOT, bottom: false } }) as unknown as Item))), null, null);
    for (const other of [plain, bare, uncut]) {
      expect(holders(other)).toEqual([]);
      expect(other.root.children.map((kid) => kid.constructor)).toEqual(plain.root.children.map((kid) => kid.constructor));
      expect(kinds(other)).toEqual(kinds(painter));
    }
    // Let go with the screen: the holder and its mask go, its words leave it as any word leaves the screen.
    const one = list!.children[1] as InstanceType<Pixi['Text']>;
    painter.show(screen([word('else')]), null, null);
    expect(list!.destroyed).toBe(true);
    expect(list!.ramp.destroyed).toBe(true);
    expect(one.parent).toBeNull();
    for (const p of [painter, both, plain, bare, uncut]) p.destroy();
  }, LIST_FADE_MS);

  it('the three cells of the kit\'s row (l) (tests/world/kit/lay_measure.mjs l.703: the Remap list on the phone held sideways): the binding plate the list\'s foot cuts lies under one mask whose foot ramp is the kit\'s length at the list\'s own scale and ends on the list\'s last row', () => {
    expect(mine.Ended, 'src/ui/paint.ts gives no `Ended`').toBeTypeOf('function');
    const cells: [string, string][] = [['list_not_approved', 'Move Left slot 1'], ['after_reset_not_approved', 'Move Left slot 1'], ['swap_not_approved', 'Hold slot 1']];
    const LIST = 'action list';
    for (const [moment, cutName] of cells) {
      const held = layoutsOf('remap_keys').find((h) => h.name === `${moment}_sideways_phone.json`);
      expect(held, `remap_keys/${moment}_sideways_phone.json`).toBeDefined();
      const rest = composedOf(held!.file);
      const still = rest.scrolls.find((s) => s.name === LIST)!;
      expect(still, `${moment}: "${LIST}" scrolls`).toBeDefined();
      // The cut thing, by the file's own name of it: a control of the list. Where the list at rest does not cut it
      // (the moment's still stands further down its list), the list is moved until the window's foot stands on its middle.
      const named = rest.controls.find((c) => c.name === cutName);
      expect(named, `${moment}: "${cutName}" is a control`).toBeDefined();
      const foot0 = still.rect.y + still.rect.height;
      const move = named!.stop?.bottom !== undefined ? 0 : Math.min(still.over, Math.max(0, named!.drawn.y + named!.drawn.height / HALF - foot0));
      const out = move === 0 ? rest : composedOf(held!.file, held!.file.elements, { scroll: { [LIST]: move } });
      const sc = out.scrolls.find((s) => s.name === LIST)!;
      const el = everyElement(held!.file).find(({ el: e }) => e.name === LIST)!.el;
      const length = lengthOf(READ)! * sc.rect.width / el.box![2]!;
      const cutControl = out.controls.find((c) => c.name === cutName);
      expect(cutControl!.stop?.bottom, `${moment}: the foot of "${LIST}" cuts "${cutName}"`).toBeCloseTo(sc.rect.y + sc.rect.height);
      const painter = new Painter(kitOf(READ));
      painter.show(out, null, null);
      const lists = holders(painter).filter((h) => Math.abs(h.ends.rect.y - sc.rect.y) < NEAR && Math.abs(h.ends.rect.x - sc.rect.x) < NEAR);
      expect(lists.length, `${moment}: one mask for "${LIST}"`).toBe(1);
      const foot = lists[0]!.bands[lists[0]!.bands.length - 1]!;
      expect([foot.from, foot.to], moment).toEqual([1, 0]);
      expect(foot.rect.height, moment).toBeCloseTo(length);
      expect(foot.rect.y + foot.rect.height, moment).toBeCloseTo(sc.rect.y + sc.rect.height);
      // The ramp lies over the part of the cut control in sight, side to side.
      expect(foot.rect.x, moment).toBeLessThanOrEqual(cutControl!.drawn.x);
      expect(foot.rect.x + foot.rect.width, moment).toBeGreaterThanOrEqual(cutControl!.drawn.x + cutControl!.drawn.width);
      expect(cutControl!.drawn.y + cutControl!.drawn.height, moment).toBeCloseTo(sc.rect.y + sc.rect.height);
      painter.destroy();
    }
  }, LIST_FADE_MS);
});
