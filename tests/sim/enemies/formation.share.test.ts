// The count of Geometric Formation's file requests (tests/sim/enemies/formation.share.ts; the plan's check of
// game-plan/ENEMIES-behaviours.md l.533, "65 to 85% of Acolyte file requests enter as files"; the mapper's
// O608). What is asked here is that the count counts: every file the director sent is in it once, each in
// one of its three places, each bracket a file's own. The share itself is a play-review target (l.535:
// "These are play-review targets, not measured frequencies"): it is counted and written, never asserted.
//
// As it runs with the whole of the tests: one ride of the sample's first level with the late build, a
// minute of steps long, and one of the level below the table's levels (lowLevel), where the director asks a
// file of every arrival and the rule's cap is one: there the rule refuses, on any build of the director (the
// director budgets what it asks on the table's levels: the manager's BUILD-34, Dec 3, 2026). The whole sample (three levels, two builds, the bed's two seeds, each level whole)
// is a hand's run, about twenty-five minutes of this machine:
//   FORMATION_SHARE=whole npx vitest run tests/sim/enemies/formation.share.test.ts
// It writes its lines to out/work/formation-share.txt. FORMATION_SHARE_SKIP=<n> passes over the first n rides
// of its order (a run taken up again).
// No number of the game is typed here.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { fileMost } from '../../../src/sim/enemies/formation';
import { BED_SEEDS, data } from '../integration/bed';
import { LAND, SECONDS_A_MINUTE, lowLevel, planRow, rideShare, sampleLevels, shareLine } from './formation.share';
import type { Build, Share } from './formation.share';

const WHOLE = process.env['FORMATION_SHARE'] === 'whole';
const SKIP = Number(process.env['FORMATION_SHARE_SKIP'] ?? 0);
/** A unit, no number of the game. */
const PERCENT = 100;
/** A minute of steps: a unit of time. */
const MINUTE = SECONDS_A_MINUTE * data.stepHz;
/**
 * PICK (a raised limit): the ride takes seconds of the machine, not of the game. MEASURED alone on this
 * sandbox: 6.0 s for the two rides of a minute. The limit is the level's length in steps, as milliseconds; the
 * hand's run of the whole sample has none.
 */
const LIMIT = WHOLE ? 0 : data.level(sampleLevels()[0]!).lengthS * data.stepHz;

/** What holds for every count, whatever the ride. */
function sound(s: Share): void {
  // Every file the director sent, once: the count's own tally beside the director's number of files.
  expect(s.requests).toBe(s.sent);
  // Each in one place.
  expect(s.entered + s.marchedUnseen + s.notMarched).toBe(s.requests);
  expect(s.why.cap + s.why.lesson + s.why.atBirth + s.why.other).toBe(s.notMarched);
  // The look before the enemies' move saw every file's birth. Its reading of why is not asserted against
  // the rule: on the same tick the rule may let an older file go and march the new one in its place, which
  // the look before the move reads as a full cap (Share.whyWrong counts them).
  expect(s.why.other).toBe(0);
  expect(s.whyWrong).toBeLessThanOrEqual(s.entered + s.marchedUnseen);
  // By minute as in all.
  expect(s.minutes.reduce((n, m) => n + m.requests, 0)).toBe(s.requests);
  expect(s.minutes.reduce((n, m) => n + m.starts, 0)).toBe(s.entered);
  // No file of more bodies than the card lets, none of no body.
  expect(s.sizes.length - 1).toBeLessThanOrEqual(fileMost());
  expect(s.sizes[0] ?? 0).toBe(0);
  expect(s.sizes.reduce((n, files) => n + files, 0)).toBe(s.requests);
  expect(s.enteredOfSeveral).toBeLessThanOrEqual(s.entered);
}

describe('Geometric Formation: the share of file requests that enter as files (l.533, the mapper\'s O608)', () => {
  it('the plan\'s row is read by its words: a share in percent, starts a minute, the levels of the sample on the rule\'s land', () => {
    const row = planRow();
    expect(row.sharePct[0]).toBeGreaterThan(0);
    expect(row.sharePct[1]).toBeGreaterThan(row.sharePct[0]);
    expect(row.sharePct[1]).toBeLessThanOrEqual(PERCENT);
    expect(row.startsPerMinute[1]).toBeGreaterThan(row.startsPerMinute[0]);
    const sample = sampleLevels();
    expect(new Set(sample).size).toBe(sample.length);
    for (const id of sample) {
      expect(id.startsWith(`${LAND}.`)).toBe(true);
      expect(() => data.level(id)).not.toThrow();
    }
  });

  it(WHOLE ? 'the whole sample: three levels, two builds, two seeds, each level whole' : 'a minute of the sample\'s first level and one of the level below the table\'s: every file the director sent is counted once, in one place', () => {
    if (!WHOLE) {
      const s = rideShare(sampleLevels()[0]!, BED_SEEDS[0], 'late', MINUTE);
      sound(s);
      expect(s.steps).toBe(MINUTE);
      // The director sent files and the rule marched some under a bracket; how many it asks on the table's
      // levels is the director's budget, and is not asked here.
      expect(s.requests).toBeGreaterThan(0);
      expect(s.entered).toBeGreaterThan(0);
      // A file of as many bodies as the card lets was among them.
      expect(s.sizes[fileMost()] ?? 0).toBeGreaterThan(0);
      // Below the table's levels every arrival asks and the cap is one: the rule marched some and refused some.
      const low = rideShare(lowLevel(), BED_SEEDS[0], 'late', MINUTE);
      sound(low);
      expect(low.entered).toBeGreaterThan(0);
      expect(low.entered).toBeLessThan(low.requests);
      expect(low.why.cap).toBeGreaterThan(0);
      // The count's reading of why: of the files not marched, fewer had a free place at their birth than a full cap.
      expect(low.why.atBirth).toBeLessThan(low.why.cap);
      return;
    }
    const row = planRow();
    const lines = [`The plan's row: ${row.sharePct[0]} to ${row.sharePct[1]}% of file requests enter as files; ${row.startsPerMinute[0]} to ${row.startsPerMinute[1]} visible starts a minute.`];
    const out = join(import.meta.dirname, '..', '..', '..', 'out', 'work');
    mkdirSync(out, { recursive: true });
    let passed = 0;
    for (const build of ['new', 'late'] as Build[]) {
      for (const seed of BED_SEEDS) {
        for (const level of sampleLevels()) {
          if (passed++ < SKIP) continue;
          const s = rideShare(level, seed, build);
          sound(s);
          lines.push(shareLine(s));
          writeFileSync(join(out, 'formation-share.txt'), `${lines.join('\n')}\n`);
        }
      }
    }
  }, LIMIT);
});
