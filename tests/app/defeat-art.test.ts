// The Defeat art (game-plan/LEAD-RULINGS.md l.101, LR75; the lead's order of Dec 3, 2026, 8:14 PM MT: cut B of
// the picked picture is the working picture, registered not approved). The layouts hold the art's box as a
// placeholder with no `part`; the kit reads the placeholder's name as the asking (pipeline/art/ui_kit.mjs,
// STOOD_FOR). The binder lays the part on that element: the box as it is, the placeholder's fill, border and
// words gone, the name's first word gone.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { STOOD_FOR } from '../../pipeline/art/ui_kit.mjs';
import { ART_OF } from '../../src/ui/binders/results';
import { compose } from '../../src/ui/compose';
import { COMMITTED } from '../../src/ui/kit-register';
import type { LayoutElement } from '../../src/ui/layouts';
import { nameOf, words } from '../../src/ui/words';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, layoutFile, makeCore } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
/** A ride of the first level ended by End the run: the Defeat. */
function defeated(window: string): Core {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  for (const id of END) { core.act(id); core.step(); }
  return core;
}
const ASKED = STOOD_FOR as Record<string, string>;
/** The tall box's piece: the first of the kit's list. */
const TALL = Object.values(ASKED)[0]!;
/** The window's left edge, in the layout's units. */
const EDGE = 0;
/** The panel's own frame, by the kit's name of it; and the second of a box's four numbers: how far down it lies. */
const PANEL = 'panel.frame';
const DOWN = 1;

describe('the Defeat art', () => {
  it('the binder reads the kit\'s own list of the placeholders that stand for a part', () => {
    expect(ART_OF).toEqual(ASKED);
    for (const part of Object.values(ART_OF)) expect(COMMITTED.parts[part]?.kind, part).toBe('piece');
  });

  it('in every window the placeholder of the art is the kit\'s piece in the placeholder\'s box, once, over the dimmed field and under the panel, with nothing of the placeholder (its fill, its border, its words)', () => {
    const families = new Set<string>();
    const parts = new Set<string>();
    for (const window of WINDOWS) {
      const core = defeated(window);
      expect(core.screen().id, window).toBe('defeat');
      const lay = core.layout();
      families.add(lay.family);
      const file = layoutFile('defeat', core.screen().moment!, lay.family);
      const asking = file.elements.filter((el) => Object.hasOwn(ASKED, el.name));
      expect(asking.length, window).toBe(1);
      const part = ASKED[asking[0]!.name]!;
      parts.add(part);
      const items = composed(core).items;
      const art = items.filter((item) => item.kind === 'rect' && item.piece !== undefined && Object.values(ASKED).includes(item.piece.part));
      expect(art.length, window).toBe(1);
      const piece = art[0]!;
      if (piece.kind !== 'rect') throw new Error('a piece is a rect');
      expect(piece.piece!.part, window).toBe(part);
      // The box is the placeholder's own and nothing of the placeholder's look is left: the item is the one the
      // part alone composes to in that box. The tall box's piece lies to the window's left edge and ends where
      // the placeholder ends (the lead's row of Dec 6, 2026, 9:59 AM MT; tests/ui/binders/results-knight-edge.test.ts).
      // The other piece, the lying knight of the upright phone, stands with his foot on the panel's frame: its
      // box keeps its place across, its breadth and its height, and lies as far down as the frame begins, where
      // the frame begins under his foot (the lead's rulings of Dec 6, 2026, 2:58 and 3:25 PM MT; KIT 88, the kit
      // builder's rule in src/ui/binders/results.ts, held by tests/world/kit/ui_kit.defeat_look.test.ts).
      const [x, y, w, h] = asking[0]!.box! as [number, number, number, number];
      const frame = file.elements.find((el) => el.part === PANEL)?.box;
      const down = frame !== undefined && frame[DOWN]! > y + h ? frame[DOWN]! - h : y;
      const bare: LayoutElement = { name: 'box', box: part === TALL ? [EDGE, y, x + w, h] : [x, down, w, h], bleed: true, part };
      const alone = compose({ ...file, elements: [bare] }, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
      expect(alone.items.length, window).toBe(1);
      expect(piece, window).toEqual(alone.items[0]);
      // Over the dim laid on the ended field, under the panel.
      const at = items.indexOf(piece);
      const dim = items.findIndex((item) => item.kind === 'rect' && item.rect.width >= lay.widthPx && item.rect.height >= lay.heightPx);
      const panel = items.findIndex((item) => item.kind === 'rect' && item.piece?.part === 'panel.frame');
      expect(dim, window).toBeGreaterThanOrEqual(0);
      expect(at, window).toBeGreaterThan(dim);
      expect(at, window).toBeLessThan(panel);
      // No word of the placeholder is drawn.
      const said = asking.flatMap((el) => (el.children ?? []).flatMap((k) => (k.text === undefined ? [] : [k.text])));
      expect(said.length, window).toBeGreaterThan(0);
      expect(items.flatMap((item) => (item.kind === 'text' && said.includes(String(item.text)) ? [item.text] : [])), window).toEqual([]);
    }
    // Every family is walked, and both pieces are laid somewhere.
    expect(families.size).toBeGreaterThan(1);
    expect([...parts].sort()).toEqual([...new Set(Object.values(ASKED))].sort());
  });
});
