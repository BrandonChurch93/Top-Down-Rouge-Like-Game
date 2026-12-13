// The fade of a window whose row scrolls sideways (src/ui/compose.ts, Fade; research/round7/compose/SCHEMA.md
// l.627, `"fade": [left, right]`; research/round7/compose/KNOWN-ITEMS.md l.210, "a chip row that scrolls rests
// with its last chip in view, cut by the fade through its word"; the lead's BUILD-33, point 11 (d): the
// Bestiary's land row is cut under the fade, not hard). The composer tells the painter the window and the two
// widths on each thing the window keeps and measures nothing by it. No number is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { compose } from '../../src/ui/compose';
import type { Composed, Fade } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { designBox, FAMILIES, layoutWindow, referenceInsets, referenceSize, touchMin, TOUCH_FAMILIES } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import rules from '../../src/data/ui/rules.json';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';
import { patience } from './fit/patience';

/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;

function composed(file: LayoutFile, stood: boolean = false): { out: Composed; pxPerUnit: number } {
  const family = file.shape as Family;
  const ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  const lay = layoutWindow(win);
  // WHERE THE RECORD'S ROW STOOD (`scroll_x`, src/ui/layouts.ts): the composer tells a fade at the sides where more of
  // the row lies where the page's place stands it (row O2662), so a file is asked with its row where its record stood it.
  const scroll = stood ? Object.fromEntries(everyElement(file).map(({ el }) => el).filter((el: LayoutElement) => Array.isArray(el.fade) && el.scroll_x !== undefined).map((el) => [el.name, el.scroll_x! * lay.pxPerUnit])) : {};
  return { out: compose(file, lay, { overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll }), pxPerUnit: lay.pxPerUnit };
}
/** The fades told in what was composed, each once, with how many things carry it. */
function fadesOf(out: Composed): Map<Fade, number> {
  const fades = new Map<Fade, number>();
  for (const item of out.items) if (item.fade !== undefined) fades.set(item.fade, (fades.get(item.fade) ?? 0) + 1);
  return fades;
}
const madeUp = (family: Family, elements: unknown[]): LayoutFile => ({ screen: 'made up', screen_id: 'made_up', shape: family, text_scale: rules.text_scales[0]!, elements }) as unknown as LayoutFile;

describe('the fade of a row that scrolls sideways', () => {
  it.each(TOUCH_FAMILIES)('%s: a made-up row: what the window keeps carries the window and the two widths; what stands outside it, a row with no fade and a list that scrolls down carry none', (family) => {
    const min = touchMin(family);
    const box = designBox(family);
    const chip = (name: string, x: number) => ({ name, role: 'chip', part: 'chip', box: [x, 0, min.width, min.height], text: name, size: min.height / FAMILIES.length, style: 'label' });
    // A window two chips and a half wide over a row of four: the third is cut, the fourth is out of it.
    const wide = min.width + min.width + min.width / TOUCH_FAMILIES.length;
    const chips = [chip('one', 0), chip('two', min.width), chip('three', min.width + min.width), chip('four', min.width + min.width + min.width)];
    const row = { name: 'row', clip: 'x', box: [box.x, box.y, wide, min.height], fade: [0, min.width / TOUCH_FAMILIES.length], children: chips };
    const beside = { ...chip('beside', box.x), box: [box.x, box.y + min.height + min.height, min.width, min.height] };
    const { out, pxPerUnit } = composed(madeUp(family, [row, beside]));
    const fades = [...fadesOf(out).keys()];
    expect(fades.length).toBe(1);
    const fade = fades[0]!;
    expect(fade.rect.x).toBeCloseTo(box.x * pxPerUnit);
    expect(fade.rect.width).toBeCloseTo(wide * pxPerUnit);
    expect(fade.rect.height).toBeCloseTo(min.height * pxPerUnit);
    expect(fade.left).toBe(0);
    expect(fade.right).toBeCloseTo((min.width / TOUCH_FAMILIES.length) * pxPerUnit);
    // Each thing of the row that is drawn carries it: the plates of the three chips in sight and their words; the fourth is not drawn.
    const faded = out.items.filter((item) => item.fade !== undefined);
    const told = faded.filter((item) => item.kind === 'text').map((item) => (item.kind === 'text' ? item.text : ''));
    expect(told).toEqual(['one', 'two', 'three']);
    expect(faded.filter((item) => item.kind !== 'text' && item.piece !== undefined).length).toBe(told.length);
    // The cut chip's word reaches into the fade: it is cut at the window's edge and carries the fade through its word.
    const third = faded.find((item) => item.kind === 'text' && item.text === 'three')!;
    expect(third.rect.x + third.rect.width).toBeGreaterThan(fade.rect.x + fade.rect.width - fade.right);
    // What stands outside the window carries none; the fade changes no control (it takes no press and no measure).
    expect(out.items.filter((item) => item.kind === 'text' && item.text === 'beside').every((item) => item.fade === undefined)).toBe(true);
    const plain = composed(madeUp(family, [{ ...row, fade: undefined }, beside]));
    expect(fadesOf(plain.out).size).toBe(0);
    expect(out.controls).toEqual(plain.out.controls);
    expect(out.items.map((item) => ({ ...item, fade: undefined }))).toEqual(plain.out.items.map((item) => ({ ...item, fade: undefined })));
    // Two widths of nothing are no fade; a list that scrolls down takes none (the record stops such a file).
    expect(fadesOf(composed(madeUp(family, [{ ...row, fade: [0, 0] }])).out).size).toBe(0);
    expect(fadesOf(composed(madeUp(family, [{ ...row, clip: 'y' }])).out).size).toBe(0);
  });

  it('every carried file that names a fade: its window and its two widths are told on what the window keeps, and on nothing else', () => {
    let files = 0;
    let windows = 0;
    let things = 0;
    let plain = 0;
    const screens = new Set<string>();
    for (const screen of screenFolders()) {
      for (const held of layoutsOf(screen)) {
        const asked = everyElement(held.file).map(({ el }) => el).filter((el: LayoutElement) => Array.isArray(el.fade) && (el.fade[0] > 0 || el.fade[1] > 0));
        const { out, pxPerUnit } = composed(held.file, true);
        const fades = fadesOf(out);
        if (asked.length === 0) { expect(fades.size, `${screen}/${held.name}`).toBe(0); plain += 1; continue; }
        files += 1;
        screens.add(screen);
        // A window that keeps nothing drawn tells nothing; each fade told is one window's, by its box and its widths.
        expect(fades.size, `${screen}/${held.name}`).toBeLessThanOrEqual(asked.length);
        expect(fades.size, `${screen}/${held.name}`).toBeGreaterThan(0);
        for (const [fade, count] of fades) {
          const mine = asked.filter((el) => Math.abs(fade.rect.width - el.box![2]! * pxPerUnit) < NEAR && Math.abs(fade.rect.height - el.box![3]! * pxPerUnit) < NEAR
            && Math.abs(fade.left - el.fade![0] * pxPerUnit) < NEAR && Math.abs(fade.right - el.fade![1] * pxPerUnit) < NEAR);
          expect(mine.length, `${screen}/${held.name}: a fade ${fade.left}, ${fade.right} in a window ${fade.rect.width} by ${fade.rect.height}`).toBeGreaterThan(0);
          expect(fade.left + fade.right, `${screen}/${held.name}`).toBeLessThanOrEqual(fade.rect.width + NEAR);
          windows += 1;
          things += count;
        }
        // What carries a fade shows inside its window, side to side (the window cuts it there).
        for (const item of out.items) {
          if (item.fade === undefined) continue;
          const seen = item.clip ?? item.rect;
          const midX = seen.x + seen.width / FAMILIES.length * (FAMILIES.length / (1 + 1));
          expect(midX, `${screen}/${held.name}`).toBeGreaterThanOrEqual(item.fade.rect.x - NEAR);
          expect(midX, `${screen}/${held.name}`).toBeLessThanOrEqual(item.fade.rect.x + item.fade.rect.width + NEAR);
        }
      }
    }
    console.log(`compose-fade: ${windows} windows of ${files} files of ${[...screens].join(', ')} tell their fade on ${things} things; ${plain} files name none and tell none`);
    expect(files).toBeGreaterThan(0);
    expect(screens.has('codex_bestiary')).toBe(true);
  }, patience('fadeEveryFile'));
});
