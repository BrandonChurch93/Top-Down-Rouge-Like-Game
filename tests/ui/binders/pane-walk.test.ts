// THE WALK OF A LOOK'S WINDOWS THAT MOVE (tests/ui/binders/pane-walk.ts), held on a composer made up here: a
// pane of three cards of which the second is cut by the fold and the third lies under it, a picture beside the
// pane, and the same pane laid sideways. No file of the game is read and no name or number of it is typed.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import type { Composed, Item, Scroll } from '../../../src/ui/compose';
import type { Rect } from '../../../src/ui/window-rule';
import { PART, picturesAcross } from './pane-walk';

const SIDE = 60;
const PANE: Rect = { x: 10, y: 100, width: 300, height: 200 };
/** How far the cards reach past the pane. */
const OVER = 400;
/** Where the three cards stand along the pane's way, the pane at rest: in sight, cut by the fold, under it. */
const ALONG = [10, 160, 420];
const BESIDE: Rect = { x: 700, y: 20, width: SIDE, height: SIDE };

const meet = (a: Rect, b: Rect): Rect | null => {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const width = Math.min(a.x + a.width, b.x + b.width) - x;
  const height = Math.min(a.y + a.height, b.y + b.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
};
const picture = (address: string, rect: Rect, clip: Rect | null): Item => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, art: { address, fit: 'contain', darken: 0 }, ...(clip === null ? {} : { clip }) });

/** The made-up composer: a pane that moves down (or sideways, `axis` x), as src/ui/compose.ts answers one: what lies outside is not drawn, what is cut carries the part in sight. */
function composer(axis: 'x' | 'y', calls: Record<string, number>[] = []): (scroll: Record<string, number>) => Composed {
  const pane: Rect = axis === 'y' ? PANE : { x: PANE.y, y: PANE.x, width: PANE.height, height: PANE.width };
  return (scroll) => {
    calls.push(scroll);
    const at = Math.min(OVER, Math.max(0, scroll.pane ?? 0));
    const items: Item[] = [picture('beside', BESIDE, null)];
    ALONG.forEach((along, i) => {
      const rect: Rect = axis === 'y' ? { x: pane.x + 10, y: pane.y + along - at, width: SIDE, height: SIDE } : { x: pane.x + along - at, y: pane.y + 10, width: SIDE, height: SIDE };
      const seen = meet(rect, pane);
      if (seen === null) return;
      items.push(picture(`card ${i}`, rect, seen.width === rect.width && seen.height === rect.height ? null : seen));
    });
    const list: Scroll = { name: 'pane', rect: pane, over: OVER, at, ...(axis === 'x' ? { axis, place: true as const } : {}) };
    return { items, controls: [], scrolls: [list] };
  };
}
const still = (): Composed => ({ items: [picture('one', BESIDE, null), picture('two', { ...BESIDE, y: 300 }, null)], controls: [], scrolls: [] });
const of = (address: string, all: { address: string }[]): number => all.filter((p) => p.address === address).length;

describe('the pictures of a look, its windows that move walked to their end', () => {
  it('a look with no window that moves: its pictures at rest, each whole, each once', () => {
    const all = picturesAcross(still);
    expect(all.map((p) => [p.address, p.whole])).toEqual([['one', true], ['two', true]]);
  });

  it('A CARD UNDER THE FOLD of a pane that scrolls is found by moving the pane: once, and whole', () => {
    const all = picturesAcross(composer('y'));
    expect(all.filter((p) => p.address === 'card 2')).toEqual([{ address: 'card 2', x: PANE.x + 10, y: PANE.y + ALONG[2]!, whole: true }]);
  });

  it('a card cut by the fold at rest is whole at a later stop, and is one picture still', () => {
    const all = picturesAcross(composer('y'));
    expect(all.filter((p) => p.address === 'card 1')).toEqual([{ address: 'card 1', x: PANE.x + 10, y: PANE.y + ALONG[1]!, whole: true }]);
  });

  it('every picture is counted once however many stops show it: the three cards and the one beside the pane', () => {
    const all = picturesAcross(composer('y'));
    expect(['beside', 'card 0', 'card 1', 'card 2'].map((a) => of(a, all))).toEqual([1, 1, 1, 1]);
    expect(all.every((p) => p.whole)).toBe(true);
  });

  it('a window that pans sideways is walked along its own way', () => {
    const all = picturesAcross(composer('x'));
    expect(all.filter((p) => p.address === 'card 2')).toEqual([{ address: 'card 2', x: PANE.y + ALONG[2]!, y: PANE.x + 10, whole: true }]);
    expect(['beside', 'card 0', 'card 1', 'card 2'].map((a) => of(a, all))).toEqual([1, 1, 1, 1]);
  });

  it('the stops: the rest first, the end last, no two farther apart than the named part of the window\'s length', () => {
    const calls: Record<string, number>[] = [];
    picturesAcross(composer('y', calls));
    const stops = calls.map((scroll) => scroll.pane ?? 0);
    expect(stops[0]).toBe(0);
    expect(stops[stops.length - 1]).toBe(OVER);
    for (let i = 1; i < stops.length; i++) {
      expect(stops[i]! - stops[i - 1]!).toBeGreaterThan(0);
      expect(stops[i]! - stops[i - 1]!).toBeLessThanOrEqual(PANE.height / PART);
    }
  });

  it('a picture too long for its window is shown cut at every stop: told not whole', () => {
    const long: Rect = { x: PANE.x, y: PANE.y, width: SIDE, height: PANE.height + OVER };
    const draw = (scroll: Record<string, number>): Composed => {
      const at = Math.min(OVER, Math.max(0, scroll.pane ?? 0));
      const rect = { ...long, y: long.y - at };
      return { items: [picture('long', rect, meet(rect, PANE))], controls: [], scrolls: [{ name: 'pane', rect: PANE, over: OVER, at }] };
    };
    expect(picturesAcross(draw)).toEqual([{ address: 'long', x: long.x, y: long.y, whole: false }]);
  });
});
