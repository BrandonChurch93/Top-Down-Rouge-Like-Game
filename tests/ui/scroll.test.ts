// A list longer than its box scrolls (game-plan/LEAD-RULINGS.md LR363, LR377): its rows move up by as far as
// it was scrolled, never past the last row, and nothing of it shows outside its box. Read from the carried layouts.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { compose } from '../../src/ui/compose';
import type { Composed, Scroll } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceWindow } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile } from '../app/helpers';

/** The halves of a whole: a count. */
const HALVES = 2;
const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;

/** A list of the file made longer than its box: its rows, then the same rows again under them. */
function longer(file: LayoutFile): { file: LayoutFile; list: string } | null {
  const out = structuredClone(file);
  const walk = (els: LayoutElement[]): LayoutElement | null => {
    for (const el of els) {
      if (el.clip === 'y' && (el.children ?? []).length > 0 && el.box !== undefined) return el;
      const inner = walk(el.children ?? []);
      if (inner !== null) return inner;
    }
    return null;
  };
  const list = walk(out.elements);
  if (list === null) return null;
  const [, , , height] = list.box as [number, number, number, number];
  const under = structuredClone(list.children!).map((c) => {
    if (c.box === undefined) return c;
    const [x, y, w, h] = c.box as [number, number, number, number];
    return { ...c, name: `${c.name} again`, box: [x, y + height, w, h] };
  });
  list.children = [...list.children!, ...under];
  return { file: out, list: list.name };
}

describe('a list longer than its box', () => {
  const cases: [string, string, string][] = [['pause', 'pause_stats', 'phoneSideways'], ['defeat', 'defeat_standard', 'phoneUpright'], ['victory', 'victory_first_clear', 'phoneSideways']];
  for (const [screen, moment, window] of cases) {
    it(`${screen} on ${window}: scrolls by what it is asked, stops at its last row, shows nothing outside its box`, () => {
      const win = referenceWindow(window, windows[window]!);
      const lay = layoutWindow(win);
      const made = longer(layoutFile(screen, moment, lay.family));
      expect(made).not.toBeNull();
      const at = (scroll: Record<string, number>): Composed => compose(made!.file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll });
      const list = (c: Composed): Scroll => c.scrolls.find((s) => s.name === made!.list)!;
      const top = at({});
      expect(list(top).over).toBeGreaterThan(0);
      expect(list(top).at).toBe(0);
      const half = list(top).over / HALVES;
      const mid = at({ [made!.list]: half });
      expect(list(mid).at).toBe(half);
      const end = at({ [made!.list]: list(top).over + half });
      expect(list(end).at).toBe(list(top).over);
      expect(list(at({ [made!.list]: -half })).at).toBe(0);
      // The rows moved: what stands at the end is not what stood at the top. No face of the list lies outside its box.
      expect(JSON.stringify(end.items)).not.toBe(JSON.stringify(top.items));
      const plain = compose(layoutFile(screen, moment, lay.family), lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale });
      const box = list(top).rect;
      for (const c of [top, mid, end]) {
        const own = c.items.filter((item) => item.kind === 'rect' && !plain.items.some((p) => JSON.stringify(p) === JSON.stringify(item)));
        for (const item of own) {
          // What shows of a face: a part of the kit past the box keeps its own box and carries the part in sight (`clip`);
          // so does a piece that holds a picture or a ground that fades (a rule that fades at its ends), which would
          // be squeezed if its box were shrunk (compose.ts `cut`, tests/ui/compose-picture-cut.test.ts).
          const seen = item.clip ?? item.rect;
          expect(seen.y).toBeGreaterThanOrEqual(box.y);
          expect(seen.y + seen.height).toBeLessThanOrEqual(box.y + box.height);
          if (item.clip !== undefined) expect(item.kind === 'rect' && (item.piece !== undefined || item.art !== undefined || item.glow !== undefined || item.wash !== undefined)).toBe(true);
        }
      }
    });
  }
});
