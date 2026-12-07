// A piece that is turned with what it holds (K1 of O1280; the lead's ruling of Dec 5, 2026, 4:22 AM MT: "(1),
// (2) a piece with children is turned with them"). The record writes an element's turn as a `transform:rotate`
// on the element (research/round7/compose/compose.py l.1287), which turns its children with it about the
// middle of ITS box: the cards of the chest's fan with their pictures and names, the two parts of an evolution
// and of a fusion, the new card with its seal. The composer told a turn on no child, and a word carried none.
// What is held here: every element of the carried files that carries a turn and has children tells it on
// every item it and its children lay, words too, each about the middle of the element's own box (`about`,
// where that is not the item's own middle); no other item of the file is moved; no carried file turns an
// element inside a turned one; an item's `about` goes with a list that moves it; and the painter turns an item
// about the point it names, a word as any other.
// The counts are the build's own, not numbers of the game; the made-up boxes are none either.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { NO_KIT } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';
import { composedOf, FAMILIES } from './binders/g2-kit';
import { RIDES_LOOP_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';
import { at, middle, roundAt, turnedOf, upright } from './turned-kit';
import type { Point } from './turned-kit';

/** The test's own patience, not a number of the game: a screen's files are composed four times for each turned element. */
const WALK_MS = RIDES_LOOP_MS + RIDES_LOOP_MS;
/** The elements of the carried files that carry a turn and have children (tests/ui/turned-pieces.test.ts holds the whole count). */
const GROUPS = 146;
const aboutOf = (item: Item): Point | undefined => (item as { about?: Point }).about;
const turnOf = (item: Item): number | undefined => (item as { turn?: number }).turn;
/**
 * An item less the marks of its line (`caps`, `lift`). They are the ROW's, not the piece's: a tilted plate stands on
 * no row with an upright one (the lead's yes of Dec 6, 2026, 6:44 PM MT on the kit builder's pick 1: "the middle card
 * of the fan is no row with its tilted neighbours, its name by its middle"), so a piece that is turned alone leaves the
 * row it would stand in upright, and its mark and its neighbours' may differ from the plain file's. What a mark may
 * be is held by tests/ui/caps-on-plates.test.ts and tests/ui/like-plates-line.test.ts.
 */
const unmarked = (item: Item): Item => {
  const bare = { ...item } as Record<string, unknown>;
  delete bare.caps;
  delete bare.lift;
  return bare as unknown as Item;
};

describe('the composer tells the turn of a piece on all it holds', () => {
  let groups = 0;

  it.each(screenFolders())('%s: each turned element with children tells its turn on every item it and they lay, about the middle of its own box; no other item is moved', (screen) => {
    const { turned } = turnedOf(screen, true);
    const counts = { elements: 0, 'that lay nothing': 0, items: 0, words: 0, 'told the turn': 0, 'round on the middle': 0, 'not told': 0, 'others moved': 0 };
    for (const t of turned) {
      const where = `${t.file} > ${t.who}`;
      counts.elements += 1;
      expect(t.alone.length, where).toBe(t.plain.length);
      if (t.mine.length === 0) { counts['that lay nothing'] += 1; continue; }
      const centre = middle(t.boxed());
      t.alone.forEach((item, i) => {
        const was = t.plain[i]!;
        if (!t.mine.includes(i)) { if (JSON.stringify(unmarked(item)) !== JSON.stringify(unmarked(was))) counts['others moved'] += 1; return; }
        counts.items += 1;
        if (item.kind === 'text') counts.words += 1;
        expect(unmarked(upright(item)), where).toEqual(unmarked(was));
        const told = turnOf(item);
        if (told === t.turn && at(aboutOf(item) ?? middle(item.rect), centre)) counts['told the turn'] += 1;
        else if (told === undefined && roundAt(item, centre)) counts['round on the middle'] += 1;
        else counts['not told'] += 1;
      });
    }
    groups += counts.elements;
    if (counts.elements > 0) console.log(`turned groups, ${screen}: ${tally(counts)}`);
    expect([counts['not told'], counts['others moved'], counts['that lay nothing']], tally(counts)).toEqual([0, 0, 0]);
  }, WALK_MS);

  it('the walk met every turned element that has children', () => {
    expect(groups).toBe(GROUPS);
  });

  // PICK (no line of the record says how two turns of one branch meet in one item; CSS would lay the inner
  // turn first and the outer over it): the composer keeps the inner element's turn on its items and lays no
  // second one. No carried file asks it; this case goes red the day one does.
  it('no carried file turns an element that stands inside a turned one', () => {
    const nested: string[] = [];
    const turns = (el: LayoutElement): boolean => el.rotate !== undefined && el.rotate !== 0;
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) for (const { el, who, outer } of everyElement(file)) if (turns(el) && outer.some(turns)) nested.push(`${screen}/${name} > ${who}`);
    expect(nested).toEqual([]);
  }, WALK_MS);

  it('the point an item is turned about goes with the list that moves the item', () => {
    // A made-up list of two rows, the second a turned piece with a word; the list is one row high.
    const ROW = 100;
    const QUARTER = 90; // degrees: a unit of the turn
    const piece: LayoutElement = { name: 'turned row', box: [0, ROW, ROW + ROW, ROW], fill: '#000', rotate: QUARTER, children: [{ name: 'its mark', box: [0, 0, ROW / 2, ROW / 2], fill: '#fff' }] };
    const list: LayoutElement = { name: 'made-up list', box: [0, 0, ROW + ROW, ROW], clip: 'y', children: [{ name: 'first row', box: [0, 0, ROW + ROW, ROW], fill: '#000' }, piece] };
    const file = { screen: 'made up', screen_id: 'made_up', shape: FAMILIES[0], text_scale: 1, elements: [list] } as unknown as LayoutFile;
    const rest = composedOf(file);
    const over = rest.scrolls[0]!.over;
    expect(over).toBeGreaterThan(0);
    const end = composedOf(file, file.elements, { scroll: { [list.name]: over } });
    const marks = (items: Item[]): Item[] => items.filter((item) => turnOf(item) === QUARTER);
    // At rest the turned row is under the window: only at the end is it there, its mark with it.
    const moved = marks(end.items);
    expect(moved.length).toBe(piece.children!.length + 1);
    const centre = middle(moved[0]!.rect);
    for (const item of moved) expect(at(aboutOf(item) ?? middle(item.rect), centre)).toBe(true);
    expect(moved.some((item) => aboutOf(item) !== undefined)).toBe(true);
  });
});

describe('the painter turns an item about the point it names', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let Painter: new (kit: Kit) => InstanceType<Paint['ScreenPainter']>;
  let kit: Kit;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    kit = { register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [] };
    // Node has no canvas to measure a word on: the word is made and laid unmeasured, as tests/ui/paint-clip.test.ts does.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  const BOX: Rect = { x: 100, y: 60, width: 48, height: 30 };
  const ABOUT: Point = { x: 400, y: 300 };
  const QUARTER = 90; // degrees: a unit of the turn
  const INK = { color: 0, alpha: 1 };
  const face = (more: object): Item => ({ kind: 'rect', rect: BOX, fill: INK, stroke: null, strokeW: 0, radius: 0, alpha: 1, ...more }) as Item;
  const word = (more: object): Item => ({ kind: 'text', rect: BOX, text: 'made up', color: INK, sizePx: 20, weight: 700, align: 'left', valign: 'top', lines: 1, lineHeight: 1, alpha: 1, ...more }) as Item;
  type Holder = { constructor: unknown; label: string; children: Holder[]; updateLocalTransform(): void; localTransform: { apply(p: Point): Point } };
  const shown = (items: Item[]) => {
    const painter = new Painter(kit);
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };
  /** A quarter clockwise on the screen (y down) about a point: (dx, dy) goes to (-dy, dx). */
  const quarterAbout = (p: Point, c: Point): Point => ({ x: c.x - (p.y - c.y), y: c.y + (p.x - c.x) });

  it.each([['a face', face], ['a word', word]] as const)('%s that names a point: its holder keeps the point where it is and takes the box round it; with no point named, round the box\'s own middle', (_, make) => {
    for (const about of [ABOUT, undefined]) {
      const painter = shown([make({ turn: QUARTER, ...(about === undefined ? {} : { about }) })]);
      expect(painter.root.children.length).toBe(1);
      const holder = painter.root.children[0] as unknown as Holder;
      expect([holder.constructor, holder.label]).toEqual([pixi.Container, `turn:${QUARTER}`]);
      expect(holder.children.length).toBe(1);
      holder.updateLocalTransform();
      const centre = about ?? middle(BOX);
      expect(at(holder.localTransform.apply(centre), centre)).toBe(true);
      const corner = { x: BOX.x, y: BOX.y };
      expect(at(holder.localTransform.apply(corner), quarterAbout(corner, centre))).toBe(true);
      painter.destroy();
    }
  });

  it('a word with no turn is laid bare, as before', () => {
    const painter = shown([word({})]);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Text]);
    painter.destroy();
  });
});
