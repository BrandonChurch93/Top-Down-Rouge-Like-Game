// A bar of the Codex shows its share (the fault seen on the stills of REV 3: every bar was drawn full, so a task
// at "3 of 80" looked done). The composer cuts a fill to its `amount` (tests/ui/bar-amount.test.ts, the HUD's);
// this file holds it for the bars this package's binder fills: a task of the achievements with nothing done, with
// a share done and done whole, in the four judged windows. The targets are the catalogue's, by name.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import type { Item } from '../../../src/ui/compose';
import { rowsOf, shownView, show, targetOf } from '../../../src/ui/binders/codex_achievements';
import type { AchievementsView } from '../../../src/ui/binders/codex_achievements';
import { fileOf, inWindow, WINDOWS } from './screens3_helpers';

const SCREEN = 'codex_achievements';
const MOMENT = 'list_save_a';
/** The parts of a float a product may lose: a tool's tolerance. */
const EPS = 1e-6;
/** The task tried: the list's first row as composed, which stands in view in every window. */
const TASK = rowsOf(structuredClone(fileOf(SCREEN, MOMENT).elements))[0]!.id;
const TARGET = targetOf(TASK);
const PART = Math.floor(TARGET / 2);

const viewAt = (done: number): AchievementsView => ({ ...shownView(), granted: [], chosen: TASK, done: { ...shownView().done, [TASK]: done } });
function shapes(window: string, done: number): Item[] {
  const composed = inWindow((elements) => show(elements, viewAt(done)), SCREEN, MOMENT, window);
  if (composed === null) throw new Error(`${SCREEN} ${MOMENT} is not carried for ${window}`);
  return composed.items.filter((item) => item.kind !== 'text');
}
const key = (item: Item): string => JSON.stringify(item);
/** The shapes of `now` that `before` does not hold: the fills, since nothing else of a shape follows the count. */
const added = (now: Item[], before: Item[]): Item[] => { const had = new Set(before.map(key)); return now.filter((item) => !had.has(key(item))); };

describe('a task\'s bar shows its share, in the four windows', () => {
  it('has a task to try and the four windows', () => {
    expect(TARGET).toBeGreaterThan(1);
    expect(PART).toBeGreaterThan(0);
    expect(PART).toBeLessThan(TARGET);
    expect(WINDOWS.length).toBe(new Set(WINDOWS).size);
    expect(WINDOWS.length).toBeGreaterThan(0);
  });

  for (const window of WINDOWS) {
    it(`${window}: at nothing done no fill is drawn, at a share that share of the whole fill, done whole the whole fill`, () => {
      const none = shapes(window, 0);
      const whole = added(shapes(window, TARGET), none);
      const part = added(shapes(window, PART), none);
      expect(whole.length, 'the task has a fill in view (the chosen task\'s, and its row\'s where the row is in view)').toBeGreaterThan(0);
      expect(part.length).toBe(whole.length);
      whole.forEach((full, i) => {
        const cut = part[i]!;
        expect(full.rect.width).toBeGreaterThan(0);
        expect([cut.rect.x, cut.rect.y, cut.rect.height]).toEqual([full.rect.x, full.rect.y, full.rect.height]);
        expect(Math.abs(cut.rect.width - (full.rect.width * PART) / TARGET)).toBeLessThan(EPS);
      });
      // ROW O4101: the empty bar draws no fill: nothing it holds that the whole bar does not has a width.
      expect(added(none, shapes(window, TARGET)).filter((item) => item.rect.width > 0).map((item) => item.rect)).toEqual([]);
      // Past the target the bar is whole, never longer.
      expect(added(shapes(window, TARGET + PART), none).map((item) => item.rect)).toEqual(whole.map((item) => item.rect));
    });
  }
});
