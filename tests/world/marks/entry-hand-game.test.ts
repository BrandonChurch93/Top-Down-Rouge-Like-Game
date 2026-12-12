// THE ENTRY MARK BY HAND IS THE GAME'S (MARKS, Dec 12, 2026; the keeper's rows O2686, O2699: the changed
// copies of src/world/marks/paint.ts, entryByHand, that stood every test reaching them). The file's own
// words (paint.ts, entryByHand): "The entry mark by hand, with the broad line (`broad`) asked or not, cut by
// the walls as `warning` cuts it: for the tests and the dev page". HELD HERE: asked with the game's own word
// of the broad line (numbers.ts, ENTRY_BROAD.inGame), the mark by hand is what the game's painter lays of
// the same item on the same sink, part for part: whole, cut by a ring, cut to nothing by an empty list of
// wedges where the item names no ring, cut by a hole, and nothing at all where the item says `line` or
// `edges`. A law of sameness only: no look is judged here (the GUARD).
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { ENTRY_BROAD } from '../../../src/world/marks/numbers';
import { ENTRY_LOOK, entryByHand, warning } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

// The test's own ring and the rules' point on its wall (as entry-inward.test.ts lays them); they reach no picture of the game.
const RING = { x: 0.4, y: -0.3, r: 6 };
const BEARING = (135 * Math.PI) / 180;
const AT = { x: RING.x + Math.cos(BEARING) * RING.r, y: RING.y + Math.sin(BEARING) * RING.r };
/** An entry mark's item on the wall, the ring named. */
const named = (more: Partial<WorldItem> = {}): WorldItem => item('warning', { ...AT, x2: RING.x, y2: RING.y, size2: RING.r, size: 0.5, look: ENTRY_LOOK, form: 'tell', t: 0.3, ...more });
/** The same with no ring named: drawn on its own place. */
const bare = (more: Partial<WorldItem> = {}): WorldItem => named({ x2: AT.x, y2: AT.y, size2: 0, ...more });
/** A ring that crosses the drawing of both: its wall runs through the item's own place and a little inside. */
const CROSS = { x: RING.x, y: RING.y, r: RING.r - 0.3 };
/** A hole across the drawing: a narrow box through the mark's place, said as the contract says a hazard's box (its capsule's two ends, its half width, half its length, its way). */
const HOLE = { x: AT.x - 1.88, y: AT.y, x2: AT.x + 1.88, y2: AT.y, size: 0.12, size2: 2, angle: 0 };

const key = (p: Part): string => [p.shape, p.x, p.y, p.sx, p.sy, p.rot, p.colour, p.alpha, p.p0, p.p1].map((v) => (typeof v === 'number' ? v.toFixed(9) : v)).join(' ');
/** What a painter lays of an item: on a sink that says no device pixel, or one that says it (`px` of them to the L). */
function laid(by: 'hand' | 'game', it0: WorldItem, px = 0): string[] {
  const rec = recorder(1 / 80, 0);
  if (px > 0) Object.assign(rec.sink, { pixelL: 1 / px });
  if (by === 'hand') entryByHand(it0, rec.sink, ENTRY_BROAD.inGame);
  else warning(it0, rec.sink);
  return rec.parts.map(key);
}
const SINKS = [0, 48];

describe('the entry mark by hand, asked with the game\'s own word of the broad line, is the game\'s, part for part', () => {
  it('WHOLE: a mark that names the ring and one that names none', () => {
    for (const px of SINKS) for (const it0 of [named(), bare()]) {
      const hand = laid('hand', it0, px);
      expect(hand.length, `${px} px`).toBeGreaterThan(0);
      expect(hand, `${px} px`).toEqual(laid('game', it0, px));
    }
  });

  it('CUT BY A RING (paintCut.ring) that crosses the drawing: as the game cuts it, and not the whole mark', () => {
    for (const px of SINKS) for (const make of [named, bare]) {
      const it0 = make({ paintCut: { ring: CROSS } });
      const hand = laid('hand', it0, px);
      expect(hand.length, `${px} px`).toBeGreaterThan(0);
      expect(hand, `${px} px`).toEqual(laid('game', it0, px));
      expect(hand, `${px} px: the lever`).not.toEqual(laid('hand', make(), px));
    }
  });

  it('AN EMPTY LIST OF WEDGES (the mark\'s middle stands in a wall): nothing is laid of a mark that names no ring, as in the game; one that names the ring reads no wedge and is laid whole, as in the game', () => {
    for (const px of SINKS) {
      const none = bare({ paintCut: { wedges: [] } });
      expect(laid('hand', none, px), `${px} px`).toEqual([]);
      expect(laid('game', none, px), `${px} px`).toEqual([]);
      const whole = named({ paintCut: { wedges: [] } });
      expect(laid('hand', whole, px), `${px} px`).toEqual(laid('game', whole, px));
      expect(laid('hand', whole, px), `${px} px`).toEqual(laid('hand', named(), px));
    }
  });

  it('CUT BY A HOLE (WorldItem.hole) alone, and by a hole and a ring together: as the game cuts it, and not the whole mark', () => {
    for (const px of SINKS) for (const make of [named, bare]) for (const more of [{ hole: HOLE }, { hole: HOLE, paintCut: { ring: CROSS } }] as Partial<WorldItem>[]) {
      const it0 = make(more);
      const hand = laid('hand', it0, px);
      expect(hand.length, `${px} px`).toBeGreaterThan(0);
      expect(hand, `${px} px`).toEqual(laid('game', it0, px));
      expect(hand, `${px} px: the lever`).not.toEqual(laid('hand', make({ ...more, hole: undefined }), px));
    }
  });

  it('AN ITEM THAT SAYS `line`, `edges` or both lays nothing by hand, as in the game', () => {
    for (const more of [{ line: true }, { edges: true }, { line: true, edges: true }] as Partial<WorldItem>[]) for (const make of [named, bare]) {
      expect(laid('hand', make(more)), JSON.stringify(more)).toEqual([]);
      expect(laid('game', make(more)), JSON.stringify(more)).toEqual([]);
    }
  });
});
