// A ground that fades goes with its box when its list is moved (src/ui/compose.ts; O1488, the lead's yes of
// Dec 5, 2026, 5:49 AM MT: "the gold rule lost when the list Damage by weapon is wheeled off its top on the two
// phones is mended red first"). A hairline rule is one line that fades at its ends (a `wash` of one sweep), the
// fog of the maps a wash of several layers, a red edge one `glow`: each is told in device px, where its box
// stands. A list that scrolls and a window that pans move the boxes of what they hold; the grounds were left
// where the list first stood, so a rule moved further than its own length lay past its fade's ends and was
// drawn clear, and the fog of a panned map stayed on the glass.
// What is held here: in every carried file, with every list and window at rest and at its end, the ground of
// each item is the ground of its file's fill laid in the item's own box (`washOf`, `radialOf`), to a hair.
// No number of the game is typed: the fills and the boxes are the files' own.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { radialOf, washOf } from '../../src/ui/compose';
import type { Composed, Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Rect } from '../../src/ui/window-rule';
import { composedOf } from './binders/g2-kit';
import { isEdgeBand } from './fit/edge-band';
import { RIDES_LOOP_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';

/** The test's own patience, not a number of the game: every carried file of a screen is composed twice. */
const WALK_MS = RIDES_LOOP_MS;
/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;
/** The screens whose Damage by weapon lost its rules (the fault as it was seen), and the map that pans. */
const SEEN = ['victory', 'defeat'];
const PANS = 'world_map';

type Face = Item & { kind: 'rect' | 'ellipse' | 'ring' };
interface Ground { fill: string; units: { width: number; height: number }; round: boolean }

/** The fills of a file that fade, each once with the size of its element's box in the file's units. */
function groundsOf(file: LayoutFile): Ground[] {
  const seen = new Map<string, Ground>();
  for (const { el } of everyElement(file)) {
    const fill = (el as LayoutElement).fill;
    if (fill === undefined || !fill.includes('gradient(')) continue;
    const units = { width: el.box?.[2] ?? 0, height: el.box?.[3] ?? 0 };
    const round = el.shape === 'ellipse';
    seen.set(JSON.stringify([fill, units, round]), { fill, units, round });
  }
  return [...seen.values()];
}

/** Every number of a ground, in its order. */
const numbers = (of: unknown): number[] => typeof of === 'number' ? [of] : of !== null && typeof of === 'object' ? Object.values(of).flatMap(numbers) : [];
const near = (a: unknown, b: unknown): boolean => {
  const [x, y] = [numbers(a), numbers(b)];
  return x.length === y.length && x.every((n, i) => Math.abs(n - y[i]!) < NEAR);
};

/** The items whose ground is not that of any fill of the file laid in the item's own box, and how many carry a ground. */
function astray(out: Composed, grounds: Ground[]): { grounds: number; astray: number } {
  let all = 0;
  let lost = 0;
  // A band of an edge (O1624) is its fill's fade from a side to nothing, laid on the band's own box.
  const lies = (rect: Rect, item: Face): boolean => grounds.some((g) =>
    item.wash !== undefined ? near(washOf(g.fill, rect, g.units, g.round), item.wash) || isEdgeBand([g.fill], rect, item.wash) : near(radialOf(g.fill, rect, g.units), item.glow));
  for (const item of out.items) {
    if (item.kind === 'text' || (item.wash === undefined && item.glow === undefined)) continue;
    all += 1;
    if (!lies(item.rect, item)) lost += 1;
  }
  return { grounds: all, astray: lost };
}

describe('a ground that fades goes with its box', () => {
  const moved: Record<string, number> = {};

  it.each(screenFolders())('%s: at rest and with every list and window at its end, each ground lies in its own box', (screen) => {
    const counts = { files: 0, 'that move': 0, 'grounds at rest': 0, 'grounds moved': 0, 'astray at rest': 0, 'astray moved': 0 };
    for (const { file, name } of layoutsOf(screen)) {
      counts.files += 1;
      const grounds = groundsOf(file);
      const rest = composedOf(file);
      const atRest = astray(rest, grounds);
      counts['grounds at rest'] += atRest.grounds;
      counts['astray at rest'] += atRest.astray;
      const lists = rest.scrolls.filter((sc) => sc.over > 0);
      if (lists.length === 0 || grounds.length === 0) continue;
      counts['that move'] += 1;
      const end = composedOf(file, file.elements, { scroll: Object.fromEntries(lists.map((sc) => [sc.name, sc.over])) });
      expect(end.scrolls.some((sc) => sc.at > 0), name).toBe(true);
      const atEnd = astray(end, grounds);
      counts['grounds moved'] += atEnd.grounds;
      counts['astray moved'] += atEnd.astray;
    }
    moved[screen] = counts['grounds moved'];
    if (counts['grounds moved'] > 0) console.log(`moved grounds, ${screen}: ${tally(counts)}`);
    expect([counts['astray at rest'], counts['astray moved']], tally(counts)).toEqual([0, 0]);
  }, WALK_MS);

  it('the walk met moved grounds on Victory, on Defeat and on the map that pans', () => {
    for (const screen of [...SEEN, PANS]) expect(moved[screen], screen).toBeGreaterThan(0);
  });
});
