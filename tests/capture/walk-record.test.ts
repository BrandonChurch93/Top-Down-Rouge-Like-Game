// The walk's record as the Phase 2 gate reads it (tools/GATE-2.md, WALK): every still as one line of `stills`
// with its screen, its window and its file. The sum of the built site beside it is tools/lib/dist-sum.mjs's.
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { flatStills } from '../../tools/walk.mjs';
import { NOT_IN_PLAN, layoutNames } from '../../tools/lib/walk-list.mjs';
import { windowNames } from '../../tools/lib/game-page.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit, which a loaded machine has run a test
 * of seven times over (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts).
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const [firstPct] = layoutNames().textPcts;
const [windowA, windowB] = windowNames() as [string, string];

describe('the walk\'s record for the gate', () => {
  it('holds a line a still: the screen, the window and the file, in the walk\'s order', () => {
    const still = (screen: string, moment: string, window: string): { screen: string; moment: string; textPct: number; file: string; sha256: string } => ({ screen, moment, textPct: firstPct!, file: `${window}/${screen}--${moment}.png`, sha256: `${window}${screen}${moment}` });
    const flat = flatStills([
      { window: windowA, stills: [still('title', 'first', windowA), still('pause', 'open', windowA)] },
      { window: windowB, stills: [still('title', 'first', windowB)] },
    ]);
    expect(flat.map((s) => [s.screen, s.window, s.still])).toEqual([
      ['title', windowA, `${windowA}/title--first.png`], ['pause', windowA, `${windowA}/pause--open.png`], ['title', windowB, `${windowB}/title--first.png`],
    ]);
    expect(flat[0]).toEqual({ screen: 'title', window: windowA, still: `${windowA}/title--first.png`, moment: 'first', textPct: firstPct, sha256: `${windowA}titlefirst` });
  });

  it('carries a still\'s mark onto its line, and gives a still with no mark none', () => {
    const plain = { screen: 'pause', moment: 'open', textPct: firstPct!, file: 'f.png', sha256: 'h' };
    const flat = flatStills([{ window: windowA, stills: [{ ...plain, moment: 'extra', mark: NOT_IN_PLAN }, plain] }]);
    expect(flat[0]!.mark).toBe(NOT_IN_PLAN);
    expect(Object.hasOwn(flat[1]!, 'mark')).toBe(false);
  });

  it('is empty for a walk that kept nothing', () => {
    expect(flatStills([{ window: windowA, stills: [] }])).toEqual([]);
  });
});
