// The three mends of src/ui/compose.ts the touch test and the fit test asked for (the lead's ruling of 1:09 AM
// MT, Dec 3, 2026): a control of a list that scrolls is the part of it in sight, and none when more than half
// of it is out of sight (research/round7/compose/proof/touch_p2c141.py, its head); every kind of control the
// plan sizes takes a press, a toggle by its row and a stepper by its two arrows (game-plan/rulings/LR515.md
// l.17, (f)); a word is drawn at the size of its Text size (rules.json `_text_grow_max_note`). And the build
// names a land by its code (src/ui/words.ts).
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import { levels } from '../../src/data/index';
import { compose, STEPPER_ENDS } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { sizeAt } from '../../src/ui/text-size';
import { designBox, FAMILIES, layoutWindow, referenceInsets, referenceSize, touchMin, TOUCH_FAMILIES } from '../../src/ui/window-rule';
import type { Family, TouchFamily } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { sizeAt as measured } from './fit/measure';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

const shapes = (rules as unknown as { shapes: Record<Family, { sizes: Record<string, unknown> }> }).shapes;
const scales = rules.text_scales;
/** A quarter of a row, the share the made-up rows are cut by: a count of parts, not a number of the game. */
const PARTS = 4;
/** The parts of a float a product may lose: a tool's tolerance. */
const EPS = 1e-6;

function composed(elements: unknown[], family: Family, textScale: number = scales[0]!, scroll?: Record<string, number>) {
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  const file = { screen: 'made up', screen_id: 'made_up', shape: family, text_scale: textScale, elements } as unknown as LayoutFile;
  return { lay, file, made: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale, ...(scroll === undefined ? {} : { scroll }) }) };
}

describe('a control of a list that scrolls', () => {
  for (const family of TOUCH_FAMILIES) {
    it(`${family}: cut by a quarter it is the part in sight; cut by three quarters it is live and out of sight, and the list moved to its reach shows it whole`, () => {
      const min = touchMin(family);
      const box = designBox(family);
      const h = min.height * PARTS;
      const part = h / PARTS;
      // A row with a face of the kit (a part), as a list's rows are: what is drawn under the window is what makes the list move.
      const row = (name: string, y: number) => ({ name, role: 'row', part: 'row', box: [0, y, min.width * PARTS, h] });
      // The list's window is two rows and a half high: a row a quarter above it, a whole row, a row three quarters below it.
      const list = { name: 'list', clip: 'y', box: [box.x, box.y, min.width * PARTS, h + h + part + part], children: [row('above', -part), row('whole', h - part), row('below', h + h - part + part + part)] };
      const { made, lay } = composed([list], family);
      const by = Object.fromEntries(made.controls.map((c) => [c.name, c]));
      expect(by['whole']!.enabled).toBe(true);
      expect(by['whole']!.drawn.height).toBeCloseTo(h * lay.pxPerUnit);
      expect(by['above']!.enabled).toBe(true);
      expect(by['above']!.drawn.height).toBeCloseTo((h - part) * lay.pxPerUnit);
      expect(by['above']!.drawn.y).toBeCloseTo(by['whole']!.drawn.y - (h - part) * lay.pxPerUnit);
      for (const name of ['whole', 'above']) expect(by[name]!.unseen, name).toBe(false);
      // More than half out of the window: live (the keys come to it), reached by no pointer, with no hit box of its own.
      const below = by['below']!;
      expect(below.enabled).toBe(true);
      expect(below.unseen).toBe(true);
      expect(below.hit).toEqual(below.drawn);
      expect(below.list).toBe(list.name);
      const [moves] = made.scrolls;
      expect(moves!.name).toBe(list.name);
      // The row ends three quarters of itself under the window: so far the list must move, and it can.
      expect(below.reach).toBeCloseTo((h - part) * lay.pxPerUnit);
      expect(below.reach!).toBeLessThanOrEqual(moves!.over + EPS);
      expect(by['whole']!.reach, 'a row whole in the window asks no move').toBeUndefined();
      // The hit rectangles are made of what is in sight alone: none reaches above the list's window, none under it.
      for (const c of made.controls.filter((x) => x.enabled && !x.unseen)) {
        expect(c.hit.y).toBeGreaterThanOrEqual(by['above']!.drawn.y - EPS);
        expect(c.hit.y + c.hit.height).toBeLessThanOrEqual(moves!.rect.y + moves!.rect.height + EPS);
      }
      // The list moved so far: the row stands whole in the window and takes the pointer.
      const moved = composed([list], family, scales[0]!, { [list.name]: below.reach! }).made.controls.find((c) => c.name === 'below')!;
      expect(moved.enabled).toBe(true);
      expect(moved.unseen).toBe(false);
      expect(moved.reach).toBeUndefined();
      expect(moved.drawn.height).toBeCloseTo(h * lay.pxPerUnit);
      expect(moved.drawn.y + moved.drawn.height).toBeCloseTo(moves!.rect.y + moves!.rect.height);
    });
    it(`${family}: a low row the window cuts is grown by the touch rule no further than the edge that cuts it; a low row whole in view grows past the window`, () => {
      const min = touchMin(family);
      const box = designBox(family);
      // Rows three quarters as high as a touch asks, a row's height apart, so each has room to grow; a list's window that cuts the last by a quarter.
      const h = (min.height / PARTS) * (PARTS - 1);
      const part = h / PARTS;
      const row = (name: string, y: number) => ({ name, role: 'row', part: 'row', box: [0, y, min.width * PARTS, h] });
      const window = h + h + h + h + h - part;
      const at = box.y + min.height;
      const list = { name: 'list', clip: 'y', box: [box.x, at, min.width * PARTS, window], children: [row('whole', 0), row('middle', h + h), row('cut', h + h + h + h)] };
      const { made, lay } = composed([list], family);
      const by = Object.fromEntries(made.controls.map((c) => [c.name, c]));
      const top = at * lay.pxPerUnit;
      const foot = top + window * lay.pxPerUnit;
      const need = min.height * lay.pxPerUnit;
      for (const name of ['whole', 'middle', 'cut']) expect(by[name]!.enabled && !by[name]!.unseen, name).toBe(true);
      // The cut row: the part that shows, and a hit box that ends at the window's foot, though the rule would grow it past.
      const cutRow = by['cut']!;
      expect(cutRow.drawn.y + cutRow.drawn.height).toBeCloseTo(foot);
      expect(cutRow.drawn.height).toBeCloseTo((h - part) * lay.pxPerUnit);
      expect(cutRow.hit.y + cutRow.hit.height).toBeLessThanOrEqual(foot + EPS);
      expect(cutRow.hit.y + cutRow.hit.height).toBeCloseTo(foot);
      expect(cutRow.hit.y).toBeLessThan(cutRow.drawn.y);
      // A row whole in view at the window's top: grown to the touch's size, past the window's top edge, which is no stop for it.
      const wholeRow = by['whole']!;
      expect(wholeRow.drawn.y).toBeCloseTo(top);
      expect(wholeRow.hit.height).toBeCloseTo(need);
      expect(wholeRow.hit.y).toBeLessThan(top - EPS);
      expect(by['middle']!.hit.height).toBeCloseTo(need);
      // The same list moved by a quarter of a row: now the first row is the cut one, and its hit box begins at the window's top.
      const moved = composed([list], family, scales[0]!, { [list.name]: part * lay.pxPerUnit }).made.controls;
      const first = moved.find((c) => c.name === 'whole')!;
      expect(first.drawn.y).toBeCloseTo(top);
      expect(first.drawn.height).toBeCloseTo((h - part) * lay.pxPerUnit);
      expect(first.hit.y).toBeGreaterThanOrEqual(top - EPS);
      expect(first.hit.y + first.hit.height).toBeGreaterThan(first.drawn.y + first.drawn.height);
      const last = moved.find((c) => c.name === 'cut')!;
      expect(last.drawn.height).toBeCloseTo(h * lay.pxPerUnit);
      expect(last.hit.height).toBeCloseTo(need);
    });
    it(`${family}: cut by three quarters by a box that never moves, a control is none`, () => {
      const min = touchMin(family);
      const box = designBox(family);
      const w = min.width * PARTS;
      const part = w / PARTS;
      const cell = (name: string, x: number) => ({ name, role: 'row', box: [x, 0, w, min.height] });
      // A strip cut at its sides: a whole cell, and a cell three quarters past the strip's right edge.
      const strip = { name: 'strip', clip: 'x', box: [box.x, box.y, w + part, min.height], children: [cell('whole', 0), cell('past', w)] };
      const { made } = composed([strip], family);
      const by = Object.fromEntries(made.controls.map((c) => [c.name, c]));
      expect(made.scrolls).toEqual([]);
      expect(by['whole']!.enabled).toBe(true);
      expect(by['past']!.enabled).toBe(false);
      expect(by['past']!.unseen).toBe(true);
      expect(by['past']!.list).toBeUndefined();
    });
  }
});

describe('the kinds of control the plan sizes', () => {
  for (const family of FAMILIES) {
    it(`${family}: each takes a press, but the toggle, which its row takes`, () => {
      const min = family === 'computer' ? { width: 1, height: 1 } : touchMin(family as TouchFamily);
      for (const role of Object.keys(shapes[family].sizes)) {
        const { made, lay } = composed([{ name: `One ${role}`, role, box: [0, 0, min.width * PARTS, min.height] }], family);
        if (role === 'toggle') expect(made.controls, role).toEqual([]);
        else if (role === 'stepper') {
          expect(made.controls.map((c) => c.id), role).toEqual(STEPPER_ENDS.map((end) => `one_stepper:${end}`));
          const [less, more] = made.controls as [typeof made.controls[number], typeof made.controls[number]];
          // Each arrow is a cell as wide as the plate is high, at the plate's two ends; where the plate is higher than
          // the family's stepper stands, as wide as that (rules.json sizes.stepper.h; the record's compose.py l.1324).
          const standard = (shapes[family].sizes['stepper'] as { h: number }).h * lay.pxPerUnit;
          for (const arrow of [less, more]) expect(arrow.drawn.width, role).toBeCloseTo(Math.min(arrow.drawn.height, standard));
          expect(more.drawn.x + more.drawn.width - less.drawn.x, role).toBeCloseTo(min.width * PARTS * lay.pxPerUnit);
        } else expect(made.controls.map((c) => c.id), role).toEqual([role === 'pause' ? 'pause' : `one_${role}`]);
      }
    });
  }

  it('the Back of a screen is pressed by the id "back", whatever screen it stands on', () => {
    const ids = new Set<string>();
    for (const screen of screenFolders()) {
      for (const held of layoutsOf(screen)) {
        for (const { el } of everyElement(held.file)) if (el.role === 'iconbox' && el.name === 'Back') ids.add(composed([{ ...el, children: [] }], held.file.shape).made.controls[0]!.id);
      }
    }
    expect([...ids]).toEqual(['back']);
  }, patience('backIdEveryFile'));
});

describe('the size a word is drawn at', () => {
  it('is the size of its Text size on every element of every carried layout, as the fit test measures it', () => {
    let asked = 0;
    let grown = 0;
    for (const screen of screenFolders()) {
      for (const held of layoutsOf(screen)) {
        for (const { el } of everyElement(held.file)) {
          if (el.size === undefined) continue;
          const size = sizeAt(el, held.file);
          expect(size, `${screen}/${held.name}: ${el.name}`).toBe(measured(el, held.file.shape, held.file.text_scale));
          asked += 1;
          if (size > el.size) grown += 1;
        }
      }
    }
    expect(asked).toBeGreaterThan(0);
    expect(grown).toBeGreaterThan(0);
  }, patience('textSizeEveryElement'));

  for (const family of FAMILIES) {
    it(`${family}: a word that grows is drawn larger at each Text size after the first, by its own share or the shape's cap; one that does not grow keeps its size`, () => {
      const box = designBox(family);
      const size = box.height / scales.length / PARTS;
      const word = (name: string, grows: boolean) => ({ name, text: name, size, scales: grows, box: [box.x, box.y, box.width, size * PARTS] });
      const caps = (rules.text_grow_max as unknown as Record<string, number[]>)[family]!;
      scales.forEach((scale, i) => {
        const { made, lay } = composed([word('grows', true), word('stays', false)], family, scale);
        const texts = made.items.filter((item): item is Extract<Item, { kind: 'text' }> => item.kind === 'text');
        const [grows, stays] = [texts.find((t) => t.text === 'grows')!, texts.find((t) => t.text === 'stays')!];
        expect(stays.sizePx, `${scale}`).toBeCloseTo(size * lay.pxPerUnit);
        const gain = i === 0 ? 0 : Math.min(size * (scale - scales[0]!), caps[i - 1]!);
        expect(grows.sizePx, `${scale}`).toBeCloseTo((size + gain) * lay.pxPerUnit);
        if (i > 0) expect(grows.sizePx).toBeGreaterThan(stays.sizePx);
      });
    });
  }
});

describe('the name of a land', () => {
  it('is its name in levels.json, by its code', () => {
    expect(levels.length).toBeGreaterThan(0);
    for (const land of levels) expect(land.code === undefined ? land.name : nameOf(land.code)).toBe(land.name);
    expect(levels.filter((land) => land.code !== undefined).length).toBe(levels.length);
  });
});

describe('a stepper at an end', () => {
  it.each(FAMILIES)('%s: the arrow of the end a stepper stands at takes no press; its other arrow does', (family) => {
    const [first, last] = [STEPPER_ENDS[0]!, STEPPER_ENDS[STEPPER_ENDS.length - 1]!];
    let atEnds = 0;
    let seen = 0;
    // Every moment of the Settings in this family, at the first Text size (a file's name ends in the family).
    for (const held of layoutsOf('settings').filter((l) => l.name.endsWith(`_${family}.json`))) {
      const atEnd = everyElement(held.file).map((found) => found.el).filter((el) => el.role === 'stepper' && (el.at_start === true || el.at_end === true));
      atEnds += atEnd.length;
      const controls = composed(held.file.elements, family).made.controls;
      for (const el of atEnd) {
        const mine = controls.filter((c) => c.name === el.name);
        const less = mine.find((c) => c.id.endsWith(`:${first}`))!;
        const more = mine.find((c) => c.id.endsWith(`:${last}`))!;
        // Out of the list's sight neither takes a press; in sight the spent end is dead and the other alive.
        if (!less.enabled && !more.enabled) continue;
        seen += 1;
        expect(less.enabled, `${held.name}: ${el.name}, ${first}`).toBe(el.at_start !== true);
        expect(more.enabled, `${held.name}: ${el.name}, ${last}`).toBe(el.at_end !== true);
      }
    }
    expect(atEnds).toBeGreaterThan(0);
    expect(seen).toBeGreaterThan(0);
  });
});

describe('a locked control (game-plan/SCREENS-menus.md l.576, l.581; the lead\'s mail of Dec 3, 2026, 6:11 AM MT)', () => {
  for (const family of FAMILIES) {
    it(`${family}: it is drawn as dim as a disabled one and takes a press; a disabled and a dimmed one take none`, () => {
      const min = family === 'computer' ? touchMin(TOUCH_FAMILIES[0]!) : touchMin(family);
      const box = designBox(family);
      const states = [undefined, 'locked', 'disabled', 'dimmed'];
      const row = (state: string | undefined, n: number) => ({ name: state ?? 'plain', role: 'row', part: 'row', ...(state === undefined ? {} : { state }), box: [box.x, box.y + n * min.height * PARTS, min.width * PARTS, min.height * PARTS] });
      const { made } = composed(states.map(row), family);
      const by = Object.fromEntries(made.controls.map((c) => [c.name, c]));
      expect(Object.keys(by).sort()).toEqual(states.map((s) => s ?? 'plain').sort());
      expect(by['plain']!.enabled).toBe(true);
      expect(by['locked']!.enabled, 'a locked control takes a press').toBe(true);
      expect(by['locked']!.unseen).toBe(false);
      expect(by['disabled']!.enabled).toBe(false);
      expect(by['dimmed']!.enabled).toBe(false);
      // How dim each is drawn: the lightest thing drawn in its box.
      const alpha = (name: string): number => {
        const r = by[name]!.drawn;
        const inside = made.items.filter((i: Item) => 'rect' in i && i.rect.x >= r.x - EPS && i.rect.y >= r.y - EPS && i.rect.x + i.rect.width <= r.x + r.width + EPS && i.rect.y + i.rect.height <= r.y + r.height + EPS);
        expect(inside.length, name).toBeGreaterThan(0);
        return Math.max(...inside.map((i) => i.alpha));
      };
      expect(alpha('locked')).toBeLessThan(alpha('plain'));
      expect(alpha('locked')).toBeCloseTo(alpha('disabled'));
      expect(alpha('locked')).toBeCloseTo(alpha('dimmed'));
    });
  }
});
