// The textures the page makes itself (the words, and whatever else is of no picture file) stand under the
// danger line of picture memory as a row of the ledger, measured by the played check (the lead's ruling of
// Dec 4, 2026, 12:37 PM MT, on row O619: "the textures the page makes itself (the words) belong under the 300
// MB line, as a row of the ledger measured by the played check"). The played check
// (tests/doorways/picture-memory-check.mjs) reads the page's own count of held textures and judges it by the
// functions held here (tests/doorways/page-made.mjs). This file holds the judging itself, on made counts.
import { describe, expect, it } from 'vitest';
import { heaviest, madeByThePage, overTheRow } from './page-made.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on
// the runner's default).
const OWN_MS = 60_000;

// Made rows of a ledger: two pictures of one size, one of another; a pixel is four bytes.
const rows = [
  { size: '10x10', bytes: 400 }, { size: '10x10', bytes: 400 },
  { size: '20x5', bytes: 400 },
];

describe('the bytes of picture memory the page makes itself', () => {
  it('what the page holds less what the ledger\'s files explain: a held texture of a file\'s size is that file\'s, once for each file', () => {
    // One of the two 10x10 files and the 20x5 are held, and two textures of a size no file has.
    const some = madeByThePage({ liveBytes: 400 + 400 + 5000, held: { '10x10': 1, '20x5': 1, '32x32': 2 } }, rows);
    expect(some).toEqual({ bytes: 5000, textures: 2, ofFiles: { bytes: 800, textures: 2 } });
    // A third texture of a size two files have is no file's: the page made it.
    const third = madeByThePage({ liveBytes: 1200, held: { '10x10': 3 } }, rows);
    expect(third).toEqual({ bytes: 400, textures: 1, ofFiles: { bytes: 800, textures: 2 } });
    // Bytes no held texture's size tells (a render buffer, a texture's smaller copies) are the page's too.
    const more = madeByThePage({ liveBytes: 400 + 77, held: { '20x5': 1 } }, rows);
    expect(more).toEqual({ bytes: 77, textures: 0, ofFiles: { bytes: 400, textures: 1 } });
    expect(madeByThePage({ liveBytes: 0, held: {} }, rows)).toEqual({ bytes: 0, textures: 0, ofFiles: { bytes: 0, textures: 0 } });
  }, OWN_MS);

  it('a page that was not counted is refused aloud, not passed as a page that made none', () => {
    expect(() => madeByThePage({ held: {} } as never, rows)).toThrow('liveBytes');
    expect(() => madeByThePage({ liveBytes: Number.NaN, held: {} }, rows)).toThrow('liveBytes');
    expect(() => madeByThePage({ liveBytes: 1 } as never, rows)).toThrow('held');
    // Fewer bytes held than the files held would weigh: the count is broken, and says so.
    expect(() => madeByThePage({ liveBytes: 399, held: { '10x10': 1 } }, rows)).toThrow('fewer');
    expect(() => madeByThePage({ liveBytes: 400, held: { '10x10': 1 } }, [{ size: '10x10', bytes: Number.NaN }])).toThrow('10x10');
  }, OWN_MS);

  it('the heaviest of several counts, with its window\'s name; of none, nothing', () => {
    expect(heaviest([{ window: 'a', bytes: 3 }, { window: 'b', bytes: 9 }, { window: 'c', bytes: 9 }, { window: 'd', bytes: 1 }])).toEqual({ window: 'b', bytes: 9 });
    expect(heaviest([])).toBeNull();
    expect(() => heaviest([{ window: 'a', bytes: Number.NaN }])).toThrow('a');
  }, OWN_MS);

  it('a window that makes more than the ledger\'s row says is told, with both numbers; one the row does not name is told too', () => {
    const row = { windows: { a: { shown: 10, ride: 4 }, b: { shown: 7, ride: 7 } } };
    expect(overTheRow([{ window: 'a', shown: 10, ride: 4 }, { window: 'b', shown: 6, ride: 0 }], row)).toEqual([]);
    const over = overTheRow([{ window: 'a', shown: 11, ride: 4 }, { window: 'b', shown: 7, ride: 8 }], row);
    expect(over).toEqual([{ window: 'a', state: 'shown', measured: 11, row: 10 }, { window: 'b', state: 'ride', measured: 8, row: 7 }]);
    expect(overTheRow([{ window: 'c', shown: 0, ride: 0 }], row)).toEqual([{ window: 'c', state: 'shown', measured: 0, row: null }, { window: 'c', state: 'ride', measured: 0, row: null }]);
    // No row at all: every window is over it.
    expect(overTheRow([{ window: 'a', shown: 1, ride: 1 }], null).length).toBe(2);
    expect(() => overTheRow([{ window: 'a', shown: Number.NaN, ride: 1 }], row)).toThrow('shown');
  }, OWN_MS);

  // RULED (the lead's mail of Dec 4, 2026, 7:14 PM MT, QUESTION 2): "the row's line judges in tenths of a MB,
  // and prints the bytes beside. Why: the row is in the ledger so that the peak counts what the page makes; a
  // machine's lettering moving it by bytes is no fault and must not turn a round red."
  it('judged by a grain, a window is over the row only by a whole grain or more; both numbers of bytes are told', () => {
    const grain = 100;
    const row = { windows: { a: { shown: 1000, ride: 400 }, b: { shown: 700, ride: 700 } } };
    // Under the grain, by a byte and by all but a byte: no fault.
    expect(overTheRow([{ window: 'a', shown: 1001, ride: 499 }, { window: 'b', shown: 0, ride: 700 }], row, grain)).toEqual([]);
    // By the grain itself, and by more: told, with the bytes measured and the bytes of the row.
    expect(overTheRow([{ window: 'a', shown: 1100, ride: 400 }, { window: 'b', shown: 799, ride: 950 }], row, grain)).toEqual([
      { window: 'a', state: 'shown', measured: 1100, row: 1000 },
      { window: 'b', state: 'ride', measured: 950, row: 700 },
    ]);
    // A window the row does not name is told whatever the grain: what was never measured is not under it.
    expect(overTheRow([{ window: 'c', shown: 0, ride: 0 }], row, grain).length).toBe(2);
    // A grain that is no whole number of bytes of one or more is a throw, never a judging by nothing.
    for (const bad of [0, -1, 0.5, Number.NaN]) expect(() => overTheRow([{ window: 'a', shown: 1, ride: 1 }], row, bad)).toThrow('grain');
  }, OWN_MS);

  // RULED (the lead's mail of Dec 4, 2026, 8:33 PM MT): "what stands BESIDE THE LAND at its highest count ...
  // as a measured row, as the row of the page is".
  it('the played row is judged as the page\'s is, by its own one name: over by a whole grain or more, and a window the row does not name', () => {
    const grain = 100;
    const row = { windows: { a: { beside: 1000, at: 'x/y' }, b: { beside: 500, at: 'x/y' } } };
    expect(overTheRow([{ window: 'a', beside: 1099 }, { window: 'b', beside: 0 }], row, grain, ['beside'])).toEqual([]);
    expect(overTheRow([{ window: 'a', beside: 1100 }, { window: 'c', beside: 1 }], row, grain, ['beside'])).toEqual([
      { window: 'a', state: 'beside', measured: 1100, row: 1000 },
      { window: 'c', state: 'beside', measured: 1, row: null },
    ]);
    // No row at all: every window is told. A count without its bytes is a throw.
    expect(overTheRow([{ window: 'a', beside: 1 }], null, grain, ['beside'])).toEqual([{ window: 'a', state: 'beside', measured: 1, row: null }]);
    expect(() => overTheRow([{ window: 'a', shown: 1, ride: 1 }], row, grain, ['beside'])).toThrow('beside');
  }, OWN_MS);
});
