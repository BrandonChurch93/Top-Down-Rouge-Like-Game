// A picture of the kit behind a window that cuts (src/ui/compose.ts `cut`; found by the kit's painter, Dec 3,
// 2026, 10:04 AM MT: the page frame of Mount won shown as little boxes, each the whole frame shrunk into its
// window). The page frame is laid as windows with `clip: true`, each holding the whole frame's picture at its
// own size (research/round7/compose/SCHEMA.md, `page_frame`): the picture keeps its box and is cut by the
// window, never squeezed into it. What is drawn of it is the item's `clip`, the window; the painter masks by it.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

function composed(file: LayoutFile): Item[] {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
}
type Face = Extract<Item, { kind: 'rect' | 'ellipse' | 'ring' }>;
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1;

describe('a picture behind a window that cuts', () => {
  it('in every carried file: each window of the page frame shows its picture at the picture\'s own size, cut to the window', () => {
    let windows = 0, files = 0;
    const screens = new Set<string>();
    for (const screen of screenFolders()) for (const { file, name } of layoutsOf(screen)) {
      // The windows of the frame in the file's order: the window's box and the box of the picture it holds.
      const asked: { part: string; window: readonly number[]; picture: readonly number[] }[] = [];
      for (const { el, outer } of everyElement(file)) {
        if (el.hidden === true || outer.some((o) => o.hidden === true)) continue;
        if (el.clip !== true || typeof (el as LayoutElement & { page_frame?: unknown }).page_frame !== 'string') continue;
        for (const child of el.children ?? []) if (child.part !== undefined && child.hidden !== true && el.box !== undefined && child.box !== undefined) asked.push({ part: child.part, window: el.box, picture: child.box });
      }
      if (asked.length === 0) continue;
      const parts = new Set(asked.map((a) => a.part));
      const laid = composed(file).filter((item): item is Face => item.kind !== 'text' && item.piece !== undefined && parts.has(item.piece.part));
      expect(laid.length, `${screen}/${name}`).toBe(asked.length);
      laid.forEach((item, i) => {
        const a = asked[i]!, where = `${screen}/${name} window ${i} (${a.part})`;
        expect(item.piece!.unit, `${where}: the piece tells its unit`).toBeDefined();
        const unit = item.piece!.unit!;
        expect(item.piece!.part, where).toBe(a.part);
        // The picture keeps the box the file gives it.
        expect(near(item.rect.width, a.picture[2]! * unit) && near(item.rect.height, a.picture[3]! * unit), `${where}: the picture's own size`).toBe(true);
        const smaller = a.window[2]! < a.picture[2]! || a.window[3]! < a.picture[3]!;
        if (!smaller) return;
        // What shows of it is the window, inside the picture's box.
        const c = item.clip;
        expect(c, `${where}: carries the part in sight`).toBeDefined();
        expect(near(c!.width, a.window[2]! * unit) && near(c!.height, a.window[3]! * unit), `${where}: the window's size`).toBe(true);
        expect(c!.x >= item.rect.x - 1 && c!.y >= item.rect.y - 1 && c!.x + c!.width <= item.rect.x + item.rect.width + 1 && c!.y + c!.height <= item.rect.y + item.rect.height + 1, `${where}: the window lies on the picture`).toBe(true);
        // The place of the picture under the window is the file's: the window's corner less the picture's offset.
        expect(near(c!.x - item.rect.x, -a.picture[0]! * unit) && near(c!.y - item.rect.y, -a.picture[1]! * unit), `${where}: the part of the picture the file asks`).toBe(true);
        windows += 1;
      });
      files += 1;
      screens.add(screen);
    }
    expect(windows).toBeGreaterThan(0);
    console.log(`compose-frame: ${windows} windows of the page frame in ${files} files of ${screens.size} screens (${[...screens].join(', ')}): each picture at its own size, cut to its window`);
  }, patience('frameWindows'));
});
