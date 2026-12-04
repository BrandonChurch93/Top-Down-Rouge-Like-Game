// A stepper as it is drawn (src/ui/compose.ts, STEPPER_PLATE's note), by the record's rule
// (research/round7/compose/compose.py l.1320 to l.1329, l.1374): its plate, an arrow in a cell at each end, the
// value's word between the two cells; and an arrow that cannot step is dimmed, at the last choice as at the
// first (the lead's BUILD-33, point 8 (b): "an arrow that cannot step is dimmed, at the last cloth as at the
// first"; research/round7/compose/look/stable/RULES.md l.185). The strength is styles.json
// `states["at end"].opacity`, the cell's side rules.json shapes.<family>.sizes.stepper.h at most. No number is
// typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose, SPENT_ARROW, STEPPER_ENDS, STEPPER_ICONS, STEPPER_PLATE } from '../../src/ui/compose';
import { FILLED_ICONS } from '../../src/ui/icon-strokes';
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { designBox, FAMILIES, layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import rules from '../../src/data/ui/rules.json';
import styles from '../../src/data/ui/styles.json';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;
const SIZES = rules.shapes as unknown as Record<string, { sizes: { stepper: { h: number; min_w: number } } }>;
const AT_END = (styles.states as unknown as Record<string, { opacity: number }>)['at end']!.opacity;
type Shape = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
type Word = Extract<Item, { kind: 'text' }>;

function composed(file: LayoutFile, cut?: (part: string) => boolean, scroll?: Record<string, number>): Composed {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale, ...(cut === undefined ? {} : { cut }), ...(scroll === undefined ? {} : { scroll }) });
}

/** A stepper as drawn: its plate, its two arrows' boxes, the stand-in rings laid in them, and its word (null where the element has none). */
interface Drawn { plate: Shape; arrows: Shape[]; rings: Shape[]; word: Word | null }

/** The steppers of what was composed, in the order they were drawn: a plate, then what follows it up to the next plate or the word. */
function steppersOf(items: readonly Item[]): Drawn[] {
  const out: Drawn[] = [];
  items.forEach((item, at) => {
    if (item.kind === 'text' || item.piece?.part !== STEPPER_PLATE) return;
    const mine: Drawn = { plate: item, arrows: [], rings: [], word: null };
    for (const next of items.slice(at + 1)) {
      if (next.kind === 'text') { mine.word = next; break; }
      if (next.piece !== undefined && (STEPPER_ICONS as readonly string[]).includes(next.piece.part)) mine.arrows.push(next);
      else if (next.kind === 'ring' && next.piece === undefined) mine.rings.push(next);
      else break;
    }
    out.push(mine);
  });
  return out;
}

/** The side of the end cell of a plate, by the rule: its height, the family's standard height at most, half its width at most. */
const cellOf = (plate: Shape, family: string): number => Math.min(plate.rect.height, SIZES[family]!.sizes.stepper.h * plate.piece!.unit!, plate.rect.width / STEPPER_ENDS.length);
const midX = (item: Item): number => item.rect.x + item.rect.width / 2;
const midY = (item: Item): number => item.rect.y + item.rect.height / 2;

/** The rule held on one stepper as drawn, against the element it was drawn from. */
function holds(drawn: Drawn, el: LayoutElement, family: string, who: string): void {
  const { plate, arrows, rings, word } = drawn;
  const cell = cellOf(plate, family);
  expect(arrows.map((arrow) => arrow.piece!.part), who).toEqual([...STEPPER_ICONS]);
  const spent = [el.at_start === true, el.at_end === true];
  arrows.forEach((arrow, i) => {
    // In the middle of its end cell, the first at the plate's left end and the second at its right; inside the plate.
    expect(Math.abs(midX(arrow) - (i === 0 ? plate.rect.x + cell / 2 : plate.rect.x + plate.rect.width - cell / 2)), `${who}: arrow ${i}, across`).toBeLessThan(NEAR);
    expect(Math.abs(midY(arrow) - midY(plate)), `${who}: arrow ${i}, down`).toBeLessThan(NEAR);
    expect(arrow.rect.width, `${who}: arrow ${i}`).toBeGreaterThan(0);
    expect(arrow.rect.width, `${who}: arrow ${i}`).toBeLessThanOrEqual(cell + NEAR);
    expect(arrow.rect.height, `${who}: arrow ${i}`).toBeLessThanOrEqual(plate.rect.height + NEAR);
    // Whole where it can step; at the data's strength where it cannot. The plate is never dimmed by an end.
    expect(Math.abs(arrow.alpha - plate.alpha * (spent[i]! ? AT_END : 1)), `${who}: arrow ${i}, strength`).toBeLessThan(NEAR);
    expect(arrow.ink, `${who}: arrow ${i}, ink`).toBeDefined();
  });
  // The stand-in of an icon the kit has not cut: a ring in the arrow's own box, at the arrow's strength.
  // (A plate its list's window cuts keeps its arrows' boxes, each with the part in sight; a ring whose middle is out of the window is not laid.)
  // No ring where the painter draws the arrow from the data's own glyph (src/ui/icon-strokes.ts, FILLED_ICONS).
  if (plate.clip === undefined) expect(rings.length, `${who}: rings`).toBe(arrows.filter((arrow) => !FILLED_ICONS.includes(arrow.piece!.part)).length);
  for (const ring of rings) {
    const mine = arrows.filter((arrow) => arrow.rect.x === ring.rect.x && arrow.rect.y === ring.rect.y && arrow.rect.width === ring.rect.width && arrow.rect.height === ring.rect.height);
    expect(mine.length, `${who}: a ring in an arrow's box`).toBe(1);
    expect(ring.alpha, `${who}: ring`).toBe(mine[0]!.alpha);
  }
  // The value's word keeps the two cells free.
  if (word !== null && el.pad === undefined) {
    expect(word.rect.x, `${who}: word, left`).toBeGreaterThanOrEqual(plate.rect.x + cell - NEAR);
    expect(word.rect.x + word.rect.width, `${who}: word, right`).toBeLessThanOrEqual(plate.rect.x + plate.rect.width - cell + NEAR);
  }
}

describe('a stepper is its plate, two arrows and its word', () => {
  it('the strength of an arrow that cannot step is the data\'s, and dims', () => {
    expect(SPENT_ARROW).toBe(AT_END);
    expect(AT_END).toBeGreaterThan(0);
    expect(AT_END).toBeLessThan(1);
    expect(STEPPER_ICONS.length).toBe(STEPPER_ENDS.length);
  });

  it.each(FAMILIES)('%s: a made-up stepper at its first choice, at its last, between the two and with one choice alone', (family) => {
    const box = designBox(family);
    const size = SIZES[family]!.sizes.stepper;
    const cases: [string, Partial<LayoutElement>][] = [['first', { at_start: true }], ['last', { at_end: true }], ['between', {}], ['alone', { at_start: true, at_end: true }]];
    const elements = cases.map(([name, ends], row) => ({ name, role: 'stepper', style: 'number', size: size.h / STEPPER_ENDS.length, text: name, box: [box.x, box.y + row * size.h * STEPPER_ENDS.length, size.min_w, size.h], ...ends })) as unknown as LayoutElement[];
    const file = { screen: 'made up', screen_id: 'made_up', shape: family, text_scale: rules.text_scales[0]!, elements } as unknown as LayoutFile;
    const out = composed(file);
    const drawn = steppersOf(out.items);
    expect(drawn.length).toBe(cases.length);
    drawn.forEach((one, i) => holds(one, elements[i]!, family, `${family}: ${cases[i]![0]}`));
    const [first, last, between, alone] = drawn as [Drawn, Drawn, Drawn, Drawn];
    // At the last choice as at the first: the same dimming, on the other arrow.
    expect(first.arrows[0]!.alpha).toBeLessThan(first.arrows[1]!.alpha);
    expect(last.arrows[1]!.alpha).toBeLessThan(last.arrows[0]!.alpha);
    expect(first.arrows[0]!.alpha).toBe(last.arrows[1]!.alpha);
    expect(between.arrows[0]!.alpha).toBe(between.arrows[1]!.alpha);
    expect(between.arrows[0]!.alpha).toBe(first.arrows[1]!.alpha);
    expect(alone.arrows[0]!.alpha).toBe(alone.arrows[1]!.alpha);
    expect(alone.arrows[0]!.alpha).toBe(first.arrows[0]!.alpha);
    // The dimmed arrow is the one that takes no press.
    for (const [one, i] of [[first, 0], [last, 1]] as const) {
      const name = cases[drawn.indexOf(one)]![0];
      const mine = out.controls.filter((c) => c.name === name);
      expect(mine.map((c) => c.enabled), name).toEqual(STEPPER_ENDS.map((_, end) => end !== i));
    }
    // A plate grown higher than the family's standard keeps its end cells at the standard (the record's point 17 (c)).
    const high = { ...elements[2]!, name: 'high', box: [box.x, box.y, size.min_w, size.h * STEPPER_ENDS.length] } as unknown as LayoutElement;
    const tall = steppersOf(composed({ ...file, elements: [high] } as LayoutFile).items)[0]!;
    holds(tall, high, family, `${family}: high`);
    expect(cellOf(tall.plate, family)).toBeLessThan(tall.plate.rect.height);
    expect(Math.abs(midX(tall.arrows[0]!) - (tall.plate.rect.x + cellOf(tall.plate, family) / 2))).toBeLessThan(NEAR);
    // Where the kit has cut the arrows, no stand-in ring is laid over them.
    const cut = steppersOf(composed(file, (part) => (STEPPER_ICONS as readonly string[]).includes(part)).items);
    expect(cut.map((one) => one.rings.length)).toEqual(cases.map(() => 0));
    expect(cut.map((one) => one.arrows.length)).toEqual(cases.map(() => STEPPER_ENDS.length));
  });

  it('every stepper of every carried file: the plate, the two arrows in its end cells, the spent one dimmed, the word between', () => {
    let files = 0;
    const seen = { asked: 0, drawn: 0, first: 0, last: 0, between: 0, moved: 0 };
    const screens = new Set<string>();
    for (const screen of screenFolders()) {
      for (const held of layoutsOf(screen)) {
        const asked = everyElement(held.file).filter(({ el }) => el.role === 'stepper');
        if (asked.length === 0) continue;
        files += 1;
        screens.add(screen);
        seen.asked += asked.length;
        // A stepper is known by its name in its file.
        expect(new Set(asked.map(({ el }) => el.name)).size, `${screen}/${held.name}`).toBe(asked.length);
        // What is out of its list's window is not drawn; what is drawn is found by its first arrow's control, which lies on the plate's left end.
        const shown = new Set<string>();
        const look = (out: Composed): void => {
          const drawn = steppersOf(out.items);
          expect(drawn.length, `${screen}/${held.name}`).toBeLessThanOrEqual(asked.length);
          const taken = new Set<string>();
          for (const one of drawn) {
            const { rect } = one.plate;
            const on = out.controls.filter((c) => c.id.endsWith(`:${STEPPER_ENDS[0]}`) && Math.abs(c.drawn.x - rect.x) < NEAR && c.drawn.y >= rect.y - NEAR && c.drawn.y + c.drawn.height <= rect.y + rect.height + NEAR);
            expect(on.length, `${screen}/${held.name}: a plate at ${rect.x}, ${rect.y}`).toBe(1);
            const found = asked.find(({ el }) => el.name === on[0]!.name)!;
            expect(found, `${screen}/${held.name}: ${on[0]!.name}`).toBeDefined();
            expect(taken.has(found.el.name), `${screen}/${held.name}: ${found.who}, drawn twice`).toBe(false);
            taken.add(found.el.name);
            // A plate the window cuts down to a strip that holds neither arrow's box shows no arrow: nothing to hold there.
            if (one.plate.clip !== undefined && one.arrows.length === 0) continue;
            holds(one, found.el, held.file.shape, `${screen}/${held.name}: ${found.who}`);
            if (shown.has(found.el.name)) continue;
            shown.add(found.el.name);
            seen.drawn += 1;
            if (found.el.at_start === true) seen.first += 1;
            if (found.el.at_end === true) seen.last += 1;
            if (found.el.at_start !== true && found.el.at_end !== true) seen.between += 1;
          }
        };
        const first = composed(held.file);
        look(first);
        // One below its list's window: the list is moved to where the keys would bring it (the control's `reach`), and it is drawn there.
        for (const { el, who } of asked) {
          if (shown.has(el.name)) continue;
          const under = first.controls.find((c) => c.name === el.name && c.id.endsWith(`:${STEPPER_ENDS[0]}`))!;
          expect(under.list, `${screen}/${held.name}: ${who}, out of sight in no list`).toBeDefined();
          expect(under.reach, `${screen}/${held.name}: ${who}, out of sight and not reached`).toBeDefined();
          seen.moved += 1;
          look(composed(held.file, undefined, { [under.list!]: under.reach! }));
          expect(shown.has(el.name), `${screen}/${held.name}: ${who}, not drawn at its reach`).toBe(true);
        }
      }
    }
    console.info(`steppers: ${files} files of ${[...screens].join(', ')}; ${Object.entries(seen).map(([k, n]) => `${k} ${n}`).join(', ')}`);
    // The record lays steppers at their first choice, at their last and between; the Stable's cloth is one of them.
    expect(files).toBeGreaterThan(0);
    for (const count of Object.values(seen)) expect(count).toBeGreaterThan(0);
    expect(screens.has('settings')).toBe(true);
    expect(screens.has('stable')).toBe(true);
  }, patience('stepperEveryFile'));
});
