// THE PATHS OF A SCREEN'S FILES ARE LISTED ONCE (a fault of my own rev 1db13bf2c, found before its hand-in:
// MEASURED Dec 6, 2026, tests/ui/paint-hold-ride.test.ts "wide: no screen that stands while a ride is on hand
// asks a picture the ride has let go" took 85,441 ms alone on 1db13bf2c and 16,605 ms on the rev before it,
// 60f5c1850, and went over its limit in the list run).
// THE CAUSE, READ: src/ui/hud-top.ts `barKindOf` asks `twinCard()` for every fight it is asked about, and since
// 1db13bf2c `twinCard` asks src/ui/layouts.ts `layoutPathsOf`, which went through the name of every carried
// layout and sorted what it found, each time.
// WHAT IS HELD HERE: the list of a screen's paths is made once and is the same list at every later asking; it
// cannot be changed by the one it is handed to; and the Twins' card is the same word at every asking.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { twinCard } from '../../src/ui/hud-top';
import { layoutPathsOf } from '../../src/ui/layouts';

/** A screen and what its moments begin with, read from the layouts' own folder names: the boss's bar's bars. */
const SCREEN = 'boss_bar';
const HEAD = 'bar_';

describe('the paths of a screen\'s files', () => {
  it('are listed once: the second asking is handed the first asking\'s list', () => {
    const first = layoutPathsOf(SCREEN, HEAD);
    expect(first.length).toBeGreaterThan(0);
    expect(layoutPathsOf(SCREEN, HEAD)).toBe(first);
  });

  it('cannot be changed by the one they are handed to', () => {
    expect(Object.isFrozen(layoutPathsOf(SCREEN, HEAD))).toBe(true);
  });

  it('a head no file begins with is an empty list, and a different head is a different list', () => {
    const none = layoutPathsOf(SCREEN, `${HEAD}${HEAD}${HEAD}`);
    expect(none).toEqual([]);
    expect(layoutPathsOf(SCREEN, HEAD)).not.toBe(none);
  });

  it('the Twins\' card is one word, the same at every asking', () => {
    const card = twinCard();
    expect(card).not.toBe('');
    expect(twinCard()).toBe(card);
  });
});
