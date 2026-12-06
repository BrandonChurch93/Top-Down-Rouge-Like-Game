/**
 * THE BAND OF A CUT EDGE FOLLOWS THE SCROLL (the lead's word of Dec 6, 2026, 10:44 AM MT, by the mail of the
 * builder of Victory and Defeat of that minute: "an element named `<name> fade` whose list holds a window named
 * `<name>` is drawn only while rows lie under that window: not when the window's scroll stands at its most (over -
 * at under a hair), and not when the window does not scroll").
 *
 * A binder lays the band after its window and is not told how far the list has been moved; the composer is
 * (`options.scroll`), so the composer drops the band at the list's end, where it would shade the last row.
 * The lists here are made up, one per family: no file of the carry holds such a band.
 */
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { FADE_OF } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { composedOf, FAMILIES } from './binders/g2-kit';
import { READS_FILES_MS } from './fit/patience';

/** This test's own time limit (the lead's rule (1) of the three: a named number of milliseconds of its own). */
const FADE_MS = READS_FILES_MS;
// A made-up list: rows one made-up unit high in a window some rows high, the band half a row deep at the window's foot.
const ROW = 100;
const WIDE = ROW + ROW;
const SHOWN = 2;
const BAND = ROW / 2;
const WINDOW = 'made-up list';
const row = (n: number): LayoutElement => ({ name: `row ${n}`, box: [0, n * ROW, WIDE, ROW], fill: '#000' });
const list = (rows: number, name = WINDOW): LayoutElement => ({ name, box: [0, 0, WIDE, SHOWN * ROW], clip: 'y', children: Array.from({ length: rows }, (_, n) => row(n)) });
const band = (of: string): LayoutElement => ({ name: `${of}${FADE_OF}`, box: [0, SHOWN * ROW - BAND, WIDE, BAND], fill: `linear-gradient(to top, rgba(0,0,0,0.5), rgba(0,0,0,0) ${BAND}px)` });
const fileOf = (family: string, elements: LayoutElement[]): LayoutFile => ({ screen: 'made up', screen_id: 'made_up', shape: family, text_scale: 1, elements }) as unknown as LayoutFile;
/** The items a band is drawn with: the only fading ground of the made-up file. */
const bands = (items: Item[]): Item[] => items.filter((item) => item.kind !== 'text' && item.wash !== undefined);

describe('the band of a cut edge follows the scroll', () => {
  it('rows lie under the window: the band is drawn, at rest and wherever the list stands short of its end', () => {
    for (const family of FAMILIES) {
      const file = fileOf(family, [list(SHOWN + SHOWN), band(WINDOW)]);
      const rest = composedOf(file);
      const over = rest.scrolls.find((s) => s.name === WINDOW)!.over;
      expect(over, family).toBeGreaterThan(0);
      expect(bands(rest.items).length, `${family} at rest`).toBeGreaterThan(0);
      const part = composedOf(file, file.elements, { scroll: { [WINDOW]: over / 2 } });
      expect(bands(part.items).length, `${family} half way`).toBe(bands(rest.items).length);
    }
  }, FADE_MS);

  it('the list stands at its end: no row lies under the window, and no band is drawn', () => {
    for (const family of FAMILIES) {
      const file = fileOf(family, [list(SHOWN + SHOWN), band(WINDOW)]);
      const over = composedOf(file).scrolls.find((s) => s.name === WINDOW)!.over;
      const end = composedOf(file, file.elements, { scroll: { [WINDOW]: over } });
      expect(end.scrolls.find((s) => s.name === WINDOW)!.at, family).toBe(over);
      expect(bands(end.items).length, `${family} at its end`).toBe(0);
      // Asked to go past its end the list stands at its end: no band there either.
      const past = composedOf(file, file.elements, { scroll: { [WINDOW]: over + over } });
      expect(bands(past.items).length, `${family} past its end`).toBe(0);
    }
  }, FADE_MS);

  it('the window does not scroll (its rows end inside it): no band is drawn', () => {
    for (const family of FAMILIES) {
      const file = fileOf(family, [list(SHOWN), band(WINDOW)]);
      const rest = composedOf(file);
      expect(rest.scrolls.length, family).toBe(0);
      expect(bands(rest.items).length, `${family}, a list that fits`).toBe(0);
    }
  }, FADE_MS);

  it('a band named for a window its list does not hold is drawn as the file says, whatever any list does', () => {
    for (const family of FAMILIES) {
      const other = 'another list';
      const file = fileOf(family, [list(SHOWN + SHOWN), band(other)]);
      const over = composedOf(file).scrolls.find((s) => s.name === WINDOW)!.over;
      const end = composedOf(file, file.elements, { scroll: { [WINDOW]: over } });
      expect(bands(end.items).length, `${family}, no window of that name`).toBeGreaterThan(0);
      // A window of that name in another list (inside a panel) is not this band's either.
      const apart = fileOf(family, [{ name: 'panel', box: [0, 0, WIDE, SHOWN * ROW], children: [list(SHOWN + SHOWN)] }, band(WINDOW)]);
      const apartEnd = composedOf(apart, apart.elements, { scroll: { [WINDOW]: over } });
      expect(bands(apartEnd.items).length, `${family}, the window in another list`).toBeGreaterThan(0);
    }
  }, FADE_MS);

  it('a band inside a panel, after its window in the panel\'s own list, follows that window', () => {
    for (const family of FAMILIES) {
      const file = fileOf(family, [{ name: 'panel', box: [0, 0, WIDE, SHOWN * ROW], children: [list(SHOWN + SHOWN), band(WINDOW)] }]);
      const rest = composedOf(file);
      const over = rest.scrolls.find((s) => s.name === WINDOW)!.over;
      expect(bands(rest.items).length, `${family} at rest`).toBeGreaterThan(0);
      const end = composedOf(file, file.elements, { scroll: { [WINDOW]: over } });
      expect(bands(end.items).length, `${family} at its end`).toBe(0);
    }
  }, FADE_MS);
});
