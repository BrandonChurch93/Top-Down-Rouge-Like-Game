// MARKS 152: THE MOVES OF A ROW UNDER A BOSS'S BAR, COUNTED ON THE RIDES OF MAIN (the painter's own next row,
// named to the lead in the mail of MARKS 151).
// WHAT IS WEIGHED: the row with the gaps even (`even`, and `level`, MARKS 151) is tidier than the working row
// (`flush`, the marks a chip's step apart); this holds what STIR each costs as the marks of a boss begin and
// end: at how many moments a mark that stays stands elsewhere, how many marks so move, and how far, in shares
// of the chip (one figure in every window and at every chip).
// THE RIDES are the record's (tests/world/marks/boss-row-rides.json, the rides of main 17fae168, MARKS 149):
// this test plays no ride. The changes bear no stacks: Chill is reckoned with none.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { visibleArea } from '../../../src/core/window';
import { settingNumber } from '../../../src/data/index';
import { referenceWindow } from '../../../src/ui/window-rule';
import type { RowChange } from '../../../src/world/marks/dev/row-changes';
import { movesInOrder } from '../../../src/world/marks/dev/row-changes';
import { BAR_CHIPS, BAR_ROW_ORDERS, barEvenGap, barMarkBox, barMarkRoom, barRowPlaces } from '../../../src/world/marks/dev/status-bar';
import { barRowMoves, type BarMoves } from '../../../src/world/marks/dev/status-bar-moves';
import { STATUS_MARK, STATUS_MARK_LOOKS, type StatusMarkLook } from '../../../src/world/marks/status';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import record from './boss-row-rides.json';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The time one clause may take, in milliseconds: a named number of this file's own. */
const LIMIT_MS = 20000;
const ROOT = join(__dirname, '../../..');
const VIEW = { x: 31, y: -17 };
/** The ways weighed: the working way and the two offers of MARKS 151. */
const WAYS = ['flush', 'even', 'level'] as const;

/** The judged windows of config/showcase.json, by their pixels. */
function windows(): { name: string; width: number; height: number }[] {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width?: number; height?: number } | string> };
  const out: { name: string; width: number; height: number }[] = [];
  for (const [name, w] of Object.entries(cfg.windows)) if (typeof w === 'object' && w.width && w.height) out.push({ name, width: w.width, height: w.height });
  return out;
}
type Sink = Parameters<typeof barRowPlaces>[0];
/** A sink that says a judged window's measures at the widest view. */
function screen(w: { name: string; width: number; height: number }): Sink {
  const rule = { areaL2: settingNumber('view_area_L2'), minAspect: settingNumber('view_min_aspect'), maxAspect: settingNumber('view_max_aspect') };
  const pxPerL = visibleArea(w.width, w.height, rule).pxPerL;
  return { pointL: referenceWindow(w.name, w).deviceScale / pxPerL, pixelL: 1 / pxPerL, widthPx: w.width, heightPx: w.height };
}

/** The cut's list of the five pictures, in the packs' own form: entered by hand, as the dev page enters it. */
const LIST = 'assets-src/marks/status/pack.json';
let held: PackJson | null = null;
afterEach(() => { if (held) drop(held); held = null; });
function holdCut(): void { held = JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')) as PackJson; hold(held); }

interface Fight { fight: number; ticks: number; moments: number; movesLeft: number; changes: RowChange[] }
const RECORD = record as unknown as { rides: { ride: string; fights: Fight[] }[] };
/** The fights whose body stood. */
const fights = (): Fight[] => RECORD.rides.flatMap((r) => r.fights.filter((f) => f.ticks > 0));
/** The moves of all the fights in a way. */
function over(sink: Sink, way: string, pictured: boolean, chip?: string): BarMoves {
  const sum: BarMoves = { moments: 0, moved: 0, marks: 0, far: 0, most: 0 };
  for (const f of fights()) {
    const m = barRowMoves(sink, VIEW, f.changes, chip, way, pictured);
    sum.moments += m.moments; sum.moved += m.moved; sum.marks += m.marks; sum.far += m.far; sum.most = Math.max(sum.most, m.most);
  }
  return sum;
}
/** THE FIGURES OF THE MOVES, as this test reckoned them on the record of main 17fae168 (MARKS 152): the record's own measures in shares of the chip, no number of the game. `far` in all, `most` the farthest one mark at one moment. */
const MOVES = {
  moved: 139,
  marks: 147,
  code: { flush: { far: 152.04, most: 2.04 }, even: { far: 140.32, most: 1.75 } },
  pictures: { flush: { far: 153.42, most: 2.05 }, even: { far: 142.89, most: 1.76 } },
} as const;
/** The places after the point to which a figure of MOVES is held. */
const HELD_TO = 2;
/** One change at a tick of its own. */
const at = (tick: number, look: StatusMarkLook, kind: 'begins' | 'ends'): RowChange => ({ tick, look, kind });
/** Every two of the five, the first before the second in the row. */
const pairs = (): [StatusMarkLook, StatusMarkLook][] => STATUS_MARK_LOOKS.flatMap((a, i) => STATUS_MARK_LOOKS.slice(i + 1).map((b): [StatusMarkLook, StatusMarkLook] => [a, b]));

describe('dev: the moves of a row under the bar, counted (MARKS 152)', () => {
  it('a mark that begins or ends to the LEFT of a mark that stays moves it; one that begins or ends to its right moves none; the mark that begins or ends is itself no move', { timeout: LIMIT_MS }, () => {
    const sink = screen(windows()[0]!);
    for (const way of WAYS) for (const [a, b] of pairs()) {
      // b stays, a begins to its left, then ends.
      expect(barRowMoves(sink, VIEW, [at(5, a, 'begins')], undefined, way, false, undefined, [b]), `${way}: ${a} begins left of ${b}`).toMatchObject({ moments: 1, moved: 1, marks: 1 });
      expect(barRowMoves(sink, VIEW, [at(5, a, 'ends')], undefined, way, false, undefined, [a, b]), `${way}: ${a} ends left of ${b}`).toMatchObject({ moments: 1, moved: 1, marks: 1 });
      // a stays, b begins to its right, then ends.
      expect(barRowMoves(sink, VIEW, [at(5, b, 'begins')], undefined, way, false, undefined, [a]), `${way}: ${b} begins right of ${a}`).toEqual({ moments: 1, moved: 0, marks: 0, far: 0, most: 0 });
      expect(barRowMoves(sink, VIEW, [at(5, b, 'ends')], undefined, way, false, undefined, [a, b]), `${way}: ${b} ends right of ${a}`).toEqual({ moments: 1, moved: 0, marks: 0, far: 0, most: 0 });
      // Two changes at one tick are one moment; two ticks two.
      expect(barRowMoves(sink, VIEW, [at(5, a, 'begins'), at(5, b, 'begins')], undefined, way).moments, way).toBe(1);
      expect(barRowMoves(sink, VIEW, [at(5, a, 'begins'), at(6, b, 'begins')], undefined, way), way).toEqual({ moments: 2, moved: 0, marks: 0, far: 0, most: 0 });
    }
    // No change, no moment.
    for (const way of WAYS) expect(barRowMoves(sink, VIEW, [], undefined, way, false, undefined, ['bleed', 'rot'])).toEqual({ moments: 0, moved: 0, marks: 0, far: 0, most: 0 });
  });

  it('how far, in shares of the chip: with `flush` a chip\'s step and what the new first mark\'s drawn edge differs from the old; with `even` the breadth of the mark that began and the one length; one figure in every window and at every chip', { timeout: LIMIT_MS }, () => {
    holdCut();
    const step = 1 + STATUS_MARK.gap;
    for (const pictured of [false, true]) for (const [a, b] of pairs()) {
      // b alone, then a begins to its left: b was the first and is the second.
      const flush = step - barMarkBox(a, pictured).x0 + barMarkBox(b, pictured).x0;
      const even = barMarkRoom(a, pictured).x1 - barMarkBox(a, pictured).x0 + barEvenGap(pictured) - barMarkRoom(b, pictured).x0 + barMarkBox(b, pictured).x0;
      expect(flush).toBeGreaterThan(0);
      expect(even).toBeGreaterThan(0);
      for (const w of windows()) for (const chip of BAR_CHIPS) {
        const sink = screen(w);
        for (const [way, want] of [['flush', flush], ['even', even], ['level', even]] as const) {
          const m = barRowMoves(sink, VIEW, [at(5, a, 'begins')], chip, way, pictured, undefined, [b]);
          expect(m.far, `${way}, ${pictured}, ${w.name}, ${chip}: ${a} begins left of ${b}`).toBeCloseTo(want, 9);
          expect(m.most, `${way}, ${pictured}, ${w.name}, ${chip}: ${a} begins left of ${b}`).toBeCloseTo(want, 9);
          // And back as far when it ends.
          expect(barRowMoves(sink, VIEW, [at(5, a, 'ends')], chip, way, pictured, undefined, [a, b]).far, `${way}, ${pictured}, ${w.name}, ${chip}: ${a} ends left of ${b}`).toBeCloseTo(want, 9);
        }
      }
    }
    // Two marks that stay, one that begins to the left of both: both move, as far in all as the two, the farthest one of them.
    const sink = screen(windows()[0]!);
    for (const way of WAYS) {
      const both = barRowMoves(sink, VIEW, [at(5, 'bleed', 'begins')], undefined, way, true, undefined, ['rot', 'shock']);
      const one = barRowMoves(sink, VIEW, [at(5, 'bleed', 'begins')], undefined, way, true, undefined, ['rot']);
      expect(both, way).toMatchObject({ moments: 1, moved: 1, marks: 2 });
      expect(both.far, way).toBeCloseTo(2 * one.far, 9);
      expect(both.most, way).toBeCloseTo(one.far, 9);
    }
  });

  it('over the rides of main: every way moves a staying mark at the very moments the row grown from a left end does; `level` moves as `even` does; `even` moves the marks less far in all than `flush`', { timeout: LIMIT_MS }, () => {
    holdCut();
    const left = fights().reduce((sum, f) => sum + movesInOrder(f.changes, BAR_ROW_ORDERS.contract), 0);
    expect(left).toBe(fights().reduce((sum, f) => sum + f.movesLeft, 0));
    expect(left).toBeGreaterThan(0);
    const moments = fights().reduce((sum, f) => sum + f.moments, 0);
    for (const pictured of [false, true]) {
      const told = Object.fromEntries(WAYS.map((way) => [way, over(screen(windows()[0]!), way, pictured)])) as Record<(typeof WAYS)[number], BarMoves>;
      for (const way of WAYS) {
        expect(told[way].moments, `${way}, ${pictured}`).toBe(moments);
        expect(told[way].moved, `${way}, ${pictured}`).toBe(left);
        expect(told[way].marks, `${way}, ${pictured}`).toBe(told.flush.marks);
        expect(told[way].marks, `${way}, ${pictured}`).toBeGreaterThanOrEqual(left);
      }
      expect(told.level, `${pictured}`).toEqual(told.even);
      expect(told.even.far, `${pictured}`).toBeLessThan(told.flush.far);
      // One figure in every window and at every chip.
      for (const w of windows()) for (const chip of BAR_CHIPS) for (const way of WAYS) {
        const m = over(screen(w), way, pictured, chip);
        expect({ moments: m.moments, moved: m.moved, marks: m.marks }, `${way}, ${pictured}, ${w.name}, ${chip}`).toEqual({ moments: told[way].moments, moved: told[way].moved, marks: told[way].marks });
        expect(m.far, `${way}, ${pictured}, ${w.name}, ${chip}`).toBeCloseTo(told[way].far, 6);
        expect(m.most, `${way}, ${pictured}, ${w.name}, ${chip}`).toBeCloseTo(told[way].most, 9);
      }
    }
  });

  it('the figures of the moves on the rides of main, held: the moments with a move, the marks moved, how far in all and the farthest, by code and from the pictures', { timeout: LIMIT_MS }, () => {
    holdCut();
    const sink = screen(windows()[0]!);
    for (const [pictured, want] of [[false, MOVES.code], [true, MOVES.pictures]] as const) for (const way of WAYS) {
      const m = over(sink, way, pictured);
      const figures = want[way === 'level' ? 'even' : way];
      expect({ moved: m.moved, marks: m.marks }, `${way}, ${pictured}`).toEqual({ moved: MOVES.moved, marks: MOVES.marks });
      expect(m.far, `${way}, ${pictured}`).toBeCloseTo(figures.far, HELD_TO);
      expect(m.most, `${way}, ${pictured}`).toBeCloseTo(figures.most, HELD_TO);
    }
  });
});
