// The two marks the plan's face does not hold (the lead's ruling of Dec 3, 2026, 1:52 AM MT, on the caps `cap ✕`
// and `cap ○` of remap_keys' controller_caps_playstation files): the composer draws each by code in its cap's
// box, never as a word of a face that lacks it. The marks are the face table's own list (`missing`).
import { describe, expect, it } from 'vitest';
import { CODE_MARKS, compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import widths from '../../src/ui/face-widths.json';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

const missing = (widths as unknown as { missing: string[] }).missing;
const marks: string[] = Object.values(CODE_MARKS);
/** The parts of a pixel a product of floats may lose: a tool's tolerance. */
const EPS = 1e-6;

function made(file: LayoutFile): Item[] {
  const family = file.shape as Family, ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
}
const inside = (inner: Item['rect'], outer: Item['rect']): boolean => inner.x >= outer.x - EPS && inner.y >= outer.y - EPS && inner.x + inner.width <= outer.x + outer.width + EPS && inner.y + inner.height <= outer.y + outer.height + EPS;

/** The time a walk of every carried file may take, in ms: a test's patience under a full run, not a number of the game. */
const WALK_MS = 60_000;

describe('the marks the face lacks are drawn by code', () => {
  it('the composer\'s marks are the face table\'s missing ones, each one', () => {
    expect([...marks].sort()).toEqual([...missing].sort());
  });
  it('every layout that bears such a mark draws it inside its cap, and no word of any layout holds one', () => {
    let files = 0, caps = 0;
    for (const screen of screenFolders()) {
      for (const { name, file } of layoutsOf(screen)) {
        const bearing = everyElement(file).filter(({ el }) => el.text !== undefined && marks.includes(el.text));
        const items = made(file);
        for (const item of items) if (item.kind === 'text') for (const mark of marks) expect(item.text.includes(mark), `${screen}/${name}: the word "${item.text}"`).toBe(false);
        if (bearing.length === 0) continue;
        files += 1;
        // Each cap that bears a mark: its face is drawn, and the items drawn next are the mark's, inside the face.
        for (const { el } of bearing) {
          caps += 1;
          const rings = items.filter((i) => i.kind === 'ring' && i.piece === undefined);
          const squares = items.filter((i) => i.kind === 'rect' && i.piece === undefined && i.rect.width === i.rect.height);
          const faces = items.filter((i) => i.kind !== 'text' && i.piece?.part === el.part);
          const drawn = el.text === CODE_MARKS.ring ? rings : squares;
          expect(drawn.some((d) => faces.some((f) => inside(d.rect, f.rect))), `${screen}/${name}: ${el.name} is drawn inside a cap`).toBe(true);
        }
      }
    }
    console.log(`code marks: ${caps} caps of ${files} layouts bear a mark the face lacks, each drawn by code`);
    expect(caps).toBeGreaterThan(0);
  }, WALK_MS);
});
