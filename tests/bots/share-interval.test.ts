// A share of rides worded against a line of the plan carries the 95% interval of its seeds (the lead's mail of
// Dec 6, 2026, 3:15 AM MT: "where the gate's table words a share of rides against a line of the plan
// (BALANCE.md l.45 and its neighbours), it prints the 95 percent interval of the seeds beside the share. The
// word 'met' stays by the point figure, as the plan words a share").
//
// Two rows of the gate's table word a share of rides: the clear rate (l.45 and its neighbours) and the full
// build inside one level (the row of the form `never`). The records here are made up for the test: their
// count is the test's own, and every expected figure is computed from that count. This file is not about the
// view and lays no bed.
import { describe, expect, it } from 'vitest';
import type { RunRecord } from '../../bots/play';
import { rateInterval, readLr93 } from '../../bots/stats';
import { readingOf, show, showReading, verdictOf } from '../../bots/table';
import { readTargetsMore } from '../../bots/bands';
import { balanceText, level } from './files';
import { PACK_MS } from './limits';

const PERCENT = 100;
/** As many made-up rides as the test likes, of which the first `cleared` clear and the first `full` hold the full build. */
const RIDES = 7;
const records = (cleared: number, full: number): RunRecord[] => Array.from({ length: RIDES }, (_, i) => ({ cleared: i < cleared, fullBuild: i < full }) as RunRecord);
const targets = readTargetsMore(balanceText, level);
const rowOf = (measure: 'clearRate' | 'fullBuild') => targets.find((r) => r.measure === measure && r.holds)!;
const words = (hits: number): string => {
  const i = rateInterval(hits, RIDES)!;
  return `95% ${show(i.lo * PERCENT)} to ${show(i.hi * PERCENT)}`;
};

describe('a share of rides beside a line of the plan', () => {
  it('prints the interval of its seeds beside the clear rate', () => {
    for (const cleared of [0, RIDES - 1, RIDES]) {
      const text = showReading(readingOf('clearRate', records(cleared, 0), level), 'clearRate', rowOf('clearRate').bands.none);
      expect(text).toContain(`${RIDES} seeds, ${words(cleared)}`);
    }
  }, PACK_MS);

  it('prints the interval of its seeds beside the count of rides with the full build', () => {
    for (const full of [0, 1, RIDES]) {
      const text = showReading(readingOf('fullBuild', records(RIDES, full), level), 'fullBuild', rowOf('fullBuild').bands.expected);
      expect(text).toContain(`${full} of ${RIDES} runs`);
      expect(text).toContain(words(full));
    }
  }, PACK_MS);

  it('keeps the word by the point figure: a share inside its band is met however wide its interval', () => {
    const band = rowOf('clearRate').bands.none;
    const reading = readingOf('clearRate', records(RIDES, 0), level);
    // Every ride cleared: the share is inside "or more", and the interval's low end is under the band's edge at this count.
    expect(reading.interval!.lo).toBeLessThan(band.lo!);
    expect(verdictOf(reading, band)).toBe('met');
    expect(readLr93(reading.value!, reading.interval, band)).toBe('met');
  }, PACK_MS);
});
