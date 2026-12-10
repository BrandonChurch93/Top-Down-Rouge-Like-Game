// THE PAN BAR IS DRAGGED BY ITSELF (row O766 of work/OWED.md, the app screens builder's NOT DONE of his Rev B:
// "The pan bar is not dragged by itself; the map under it is").
//
// A window that pans sideways carries no bar by rule (research/round7/compose/SCHEMA.md l.156, "no bar is drawn
// sideways"); the sideways phone's World Map draws one itself, as two things of its file (the parts
// `scroll.track` and `scroll.thumb`), and the composer lays the thumb along the track where the map stands
// (tests/app/map-pan-bar.test.ts). game-plan/LEAD-RULINGS.md l.391, LR304: "on touch it shows the place only
// and the list is dragged, and with a mouse the bar itself is dragged". So the bar a file draws under a window
// that pans is a bar of that window to the three words the page asks a bar by (src/ui/compose.ts `onBar`,
// `barDrag`, `barTo`), along the bar's own way: sideways.
//
// Held here on EVERY carried file that draws such a bar, found by being there:
//   1. a point on the file's track is on the bar of the window that pans; a point off it is not;
//   2. the thumb dragged its whole way moves the map its whole way, half its way half;
//   3. a press on the track brings the thumb's middle there, never past an end;
//   4. moved, the thumb is still the bar's: the same of the map panned whole.
// What the walk found is printed, not typed. No number of the game is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { barDrag, barTo, onBar } from '../../src/ui/compose';
import type { Composed, Scroll } from '../../src/ui/compose';
import { composedOf } from './binders/g2-kit';
import { READS_FILES_MS } from './fit/patience';
import { layoutsOf, screenFolders } from './fit/walk';

/** This test's own time limit: it reads every carried file from the disk and composes each. */
const PAN_BAR_MS = READS_FILES_MS;
/** The parts a file names for the bar it draws itself (src/ui/compose.ts). */
const TRACK = 'scroll.track';
const THUMB = 'scroll.thumb';
/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;
const HALF = 2;

type Box = { x: number; y: number; width: number; height: number };
/** The box a part of the file is drawn in: a thing of the FILE's own (one the rule lays for a list is no top-level part of it). */
function partOf(out: Composed, part: string): Box | null {
  const of = out.items.filter((item) => item.kind === 'rect' && item.piece?.part === part);
  return of.length === 0 ? null : of[0]!.rect;
}
/** The window that pans: the first of its file that moves sideways by the file's own word. */
const panOf = (out: Composed): Scroll | undefined => out.scrolls.find((sc) => sc.axis === 'x' && sc.place === true && sc.lead === undefined);
/** True of a file that draws a bar itself: a track and a thumb among its top things. */
const drawsBar = (elements: readonly { part?: string }[]): boolean => [TRACK, THUMB].every((part) => elements.some((el) => el.part === part));

describe('the pan bar is dragged by itself (O766)', () => {
  it('in every carried file that draws a bar under a window that pans: the track is the window\'s bar; the thumb dragged its whole way moves the map its whole way; a press on the track brings the thumb there, never past an end', () => {
    const found: Record<string, number> = {};
    const off: string[] = [];
    for (const screen of screenFolders()) for (const held of layoutsOf(screen)) {
      if (!drawsBar(held.file.elements)) continue;
      const rest = composedOf(held.file);
      const pan = panOf(rest);
      if (pan === undefined) continue;
      const who = `${screen}/${held.name}`;
      for (const [part, name] of [[0, 'at rest'], [1, 'panned whole']] as const) {
        const out = composedOf(held.file, held.file.elements, { scroll: { [pan.name]: pan.over * part } });
        const sc = panOf(out)!;
        const [track, thumb] = [partOf(out, TRACK), partOf(out, THUMB)];
        const at = `${who}, ${name}`;
        expect(track, at).not.toBeNull();
        expect(thumb, at).not.toBeNull();
        const way = track!.width - thumb!.width;
        expect(way, at).toBeGreaterThan(0);
        const mid = { x: track!.x + track!.width / HALF, y: track!.y + track!.height / HALF };
        // 1. On the track; not above it, not past its end.
        if (!onBar(sc, mid)) { off.push(`${at}: the middle of the file's track is not on the bar of "${sc.name}"`); continue; }
        expect(onBar(sc, { x: mid.x, y: track!.y - track!.height }), at).toBe(false);
        expect(onBar(sc, { x: track!.x + track!.width + track!.height, y: mid.y }), at).toBe(false);
        // 2. The thumb follows the pointer: its whole way is the map's whole way.
        expect(Math.abs(barDrag(sc, way) - sc.over), at).toBeLessThan(NEAR);
        expect(Math.abs(barDrag(sc, way / HALF) - sc.over / HALF), at).toBeLessThan(NEAR);
        expect(barDrag(sc, 0), at).toBe(0);
        // 3. The thumb's middle to the track's right end, to its left of its start, to its middle.
        expect(barTo(sc, track!.x + track!.width), at).toBe(sc.over);
        expect(barTo(sc, track!.x - track!.width), at).toBe(0);
        expect(Math.abs(barTo(sc, mid.x) - sc.over / HALF), at).toBeLessThan(NEAR);
        // The thumb's own middle: the map stays where it stands.
        expect(Math.abs(barTo(sc, thumb!.x + thumb!.width / HALF) - sc.at), at).toBeLessThan(NEAR);
        // The map stood where a press says, the thumb's middle is under the press.
        const to = track!.x + track!.width / (HALF + HALF);
        const moved = composedOf(held.file, held.file.elements, { scroll: { [pan.name]: barTo(sc, to) } });
        const then = partOf(moved, THUMB)!;
        expect(Math.abs(then.x + then.width / HALF - to), at).toBeLessThan(NEAR);
      }
      found[screen] = (found[screen] ?? 0) + 1;
    }
    const files = Object.values(found).reduce((sum, n) => sum + n, 0);
    console.log(`pan-bar: ${files} carried files draw a bar under a window that pans (${Object.entries(found).map(([k, n]) => `${k} ${n}`).join(', ')}); ${off.length} lines of a track that is no bar`);
    expect(files).toBeGreaterThan(0);
    expect(off).toEqual([]);
  }, PAN_BAR_MS);
});
