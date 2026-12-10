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
import { describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import { fileMost } from '../../../src/sim/enemies/formation';
import { BED_SEEDS, data } from '../integration/bed';
import { LAND, SECONDS_A_MINUTE, arrive, begun, bracketsMostAMinute, close, lowLevel, perMinute, planRow, rideShare, sampleLevels, shareLine, spanOf, stretch } from './formation.share';
import type { Build, Minute, Share } from './formation.share';

/**
 * The time limit of one test of this file that names none of its own, in the machine's milliseconds (the
 * lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop ...; none
 * stands on vitest's own 5,000").
 * PICK (no line of the plan): the least the rule names. MEASURED Dec 4, 2026, 2:15 to 2:39 AM MT, in a whole
 * npm test: this file's longest test took 10,160 ms. A limit of the clock only: no rule of the game reads it
 * and no expect is moved.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const WHOLE = process.env['FORMATION_SHARE'] === 'whole';
const SKIP = Number(process.env['FORMATION_SHARE_SKIP'] ?? 0);
/** A unit, no number of the game. */
const PERCENT = 100;
/** A minute of steps: a unit of time. */
const MINUTE = SECONDS_A_MINUTE * data.stepHz;
/**
 * PICK (a raised limit): the ride takes seconds of the machine, not of the game. MEASURED alone on this
 * sandbox: 8.0 s for the three rides of a minute; 10.2 s in a whole npm test (Dec 4, 2026, 2:15 to 2:39 AM
 * MT). The limit is the file's own named one (it was the level's length in steps, read as milliseconds: no
 * number of the machine's of its own); the hand's run of the whole sample has none.
 */
const LIMIT = WHOLE ? 0 : FILE_LIMIT_MS;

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
  // The measure by minute as in all; every step of the ride in one minute.
  expect(s.minutes.reduce((n, m) => n + m.bolts, 0)).toBe(s.bolts);
  expect(s.minutes.reduce((n, m) => n + m.rams, 0)).toBe(s.rams);
  expect(s.minutes.reduce((n, m) => n + m.arrivals, 0)).toBe(s.arrivals);
  expect(s.minutes.reduce((n, m) => n + m.ticks, 0)).toBe(s.steps);
  // An Acolyte arrives once: no more of them than bodies seen.
  expect(s.arrivals).toBeLessThanOrEqual(s.bodiesSeen);
  // The lowest and the highest single minute stand within the minutes.
  const most = (of: (m: Share['minutes'][number]) => number): number => s.minutes.reduce((n, m) => Math.max(n, of(m)), 0);
  expect(s.span.minutes).toBeLessThanOrEqual(s.minutes.length);
  for (const [span, of] of [[s.span.requests, most((m) => m.requests)], [s.span.starts, most((m) => m.starts)], [s.span.bolts, most((m) => m.bolts)], [s.span.rams, most((m) => m.rams)]] as const) {
    expect(span[0]).toBeLessThanOrEqual(span[1]);
    expect(span[1]).toBeLessThanOrEqual(of);
  }
  // No stretch longer than the ride; none without an Acolyte that arrived in it.
  for (const [seconds, arrived] of [[s.drought.bracketS, s.drought.bracketArrivals], [s.drought.requestS, s.drought.requestArrivals]] as const) {
    expect(seconds).toBeLessThanOrEqual(s.steps / data.stepHz);
    expect(arrived > 0).toBe(seconds > 0);
    expect(arrived).toBeLessThanOrEqual(s.arrivals);
  }
  // The Hooks: a first Hook is a Hook of a body that came in a file; such a body is a carrier of the file.
  expect(s.hooks.firstOfFiled).toBeLessThanOrEqual(s.hooks.filed);
  expect(s.hooks.firstOfFiled).toBeLessThanOrEqual(s.hooks.ofFiled);
  expect(s.hooks.ofFiled).toBeLessThanOrEqual(s.hooks.all);
  expect(s.hooks.hookers).toBeLessThanOrEqual(s.hooks.all);
  // A completed Hook was seen begun.
  expect(s.hooks.all + s.hooks.others).toBeLessThanOrEqual(s.hooks.struck);
  // THE BUDGET (where the director keeps its book: the table's levels, on a build that holds the budget).
  if (s.book) {
    // The book and the count agree: every file asked is a request; each asked file entered, fell back or is
    // still held; the count's entered files are the book's, but for those the director has not yet read.
    expect(s.book.asked).toBe(s.requests);
    expect(s.book.entered + s.book.fellBack + s.book.held).toBe(s.book.asked);
    expect(s.entered).toBeGreaterThanOrEqual(s.book.entered);
    expect(s.entered - s.book.entered).toBeLessThanOrEqual(s.book.held);
    // THE LAW the budget makes (BUILD-34: "the brackets shown cannot pass the row's upper number in a
    // minute"; BUILD-35: no more brackets than the places open at a stretch's start plus those opened in
    // it): no more brackets than places opened, and in no minute more than a minute's places and the cap.
    expect(s.entered).toBeLessThanOrEqual(s.book.opened);
    for (const m of s.minutes) expect(m.starts).toBeLessThanOrEqual(bracketsMostAMinute());
  }
}

/** The rides of one build on one level, together, as a line of a report. */
function together(rides: Share[]): string {
  const sum = (of: (s: Share) => number): number => rides.reduce((n, s) => n + of(s), 0);
  // A ride with no whole minute has no single minute to name: it is left out of the lowest and the highest.
  const whole = rides.filter((s) => s.span.minutes > 0);
  const low = (of: (s: Share) => [number, number]): number => Math.min(...whole.map((s) => of(s)[0]));
  const high = (of: (s: Share) => [number, number]): number => Math.max(...whole.map((s) => of(s)[1]));
  const waveS = sum((s) => s.waveS);
  const rate = (name: string, all: number, of: (s: Share) => [number, number]): string => `${name} ${perMinute(all, waveS).toFixed(1)} a minute (${whole.length > 0 ? `single minutes ${low(of)} to ${high(of)}` : 'no whole minute'})`;
  const first = rides[0]!;
  const pct = (part: number, of: number): string => (of > 0 ? `${((part / of) * PERCENT).toFixed(1)}%` : 'none');
  return `TOGETHER ${first.level} ${first.build}, ${rides.length} rides, ${sum((s) => s.span.minutes)} whole minutes with a carrier: `
    + `${rate('requests', sum((s) => s.requests), (s) => s.span.requests)}; ${rate('brackets', sum((s) => s.entered), (s) => s.span.starts)}; `
    + `${rate('the grid\'s Bolts', sum((s) => s.bolts), (s) => s.span.bolts)}; ${rate('Rams', sum((s) => s.rams), (s) => s.span.rams)}; `
    + `entered ${sum((s) => s.entered)} of ${sum((s) => s.requests)} requests (${pct(sum((s) => s.entered), sum((s) => s.requests))}); `
    + `longest stretch without a bracket while Acolytes arrived ${Math.max(...rides.map((s) => s.drought.bracketS)).toFixed(1)} s, without a request ${Math.max(...rides.map((s) => s.drought.requestS)).toFixed(1)} s; `
    + `first Hooks of bodies that came in a file ${sum((s) => s.hooks.firstOfFiled)} of ${sum((s) => s.hooks.all)} completed Hooks (${pct(sum((s) => s.hooks.firstOfFiled), sum((s) => s.hooks.all))})`;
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

  it('the lowest and the highest single minute are read over the whole minutes with a carrier on the field (BUILD-35)', () => {
    const minute = (starts: number, carriers = true): Minute => ({ requests: starts + 1, starts, bolts: starts + 2, rams: starts + 3, arrivals: 0, carriers, ticks: 0 });
    const three = [minute(5), minute(2), minute(9)];
    // Three whole minutes.
    expect(spanOf(three, 3 * SECONDS_A_MINUTE)).toEqual({ minutes: 3, requests: [3, 10], starts: [2, 9], bolts: [4, 11], rams: [5, 12] });
    // The last one cut short is left out.
    expect(spanOf(three, 3 * SECONDS_A_MINUTE - 1).starts).toEqual([2, 5]);
    // A minute without a carrier is left out; a minute never seen too.
    expect(spanOf([minute(5), minute(0, false), minute(9)], 3 * SECONDS_A_MINUTE).starts).toEqual([5, 9]);
    expect(spanOf([minute(5), undefined, minute(9)], 3 * SECONDS_A_MINUTE).minutes).toBe(2);
    // None whole: nought.
    expect(spanOf(three, 1)).toEqual({ minutes: 0, requests: [0, 0], starts: [0, 0], bolts: [0, 0], rams: [0, 0] });
  });

  it('a stretch without a start runs from one start to the next and counts only when an Acolyte of another file arrived in it (BUILD-34 (g))', () => {
    const FIRST = 1;
    const SECOND = 2;
    const s = stretch();
    // Before any Acolyte: a start ends no stretch.
    close(s, 5, FIRST);
    expect(s.longest).toBe(0);
    // The bodies of the file that ends the stretch are not "Acolytes that arrived" in it.
    arrive(s, 10, SECOND);
    close(s, 20, SECOND);
    expect(s.longest).toBe(0);
    // An Acolyte of no file arrived: the stretch runs from the last start to the next one.
    arrive(s, 30, null);
    arrive(s, 40, FIRST);
    close(s, 100, FIRST);
    expect([s.longest, s.longestArrived]).toEqual([80, 1]);
    // A shorter one does not replace it; a longer one does, with its own arrivals.
    arrive(s, 110, null);
    close(s, 120, SECOND);
    expect([s.longest, s.longestArrived]).toEqual([80, 1]);
    arrive(s, 130, null);
    arrive(s, 140, FIRST);
    // The ride's end: to the last arrival, every Acolyte counted.
    close(s, 300, null);
    expect([s.longest, s.longestArrived]).toEqual([180, 2]);
    // Before the first start a stretch runs from the first Acolyte's arrival.
    const t = stretch();
    arrive(t, 50, null);
    arrive(t, 60, null);
    close(t, 90, FIRST);
    expect([t.longest, t.longestArrived]).toEqual([40, 2]);
  });

  it('a start of the grid is a pattern that stands now and did not a tick before (l.535, "the first visible cue")', () => {
    const ids = (...of: number[]): Map<number, 'bolt' | 'ram'> => new Map(of.map((id) => [id, 'bolt']));
    expect(begun(ids(1, 2), ids())).toEqual([1, 2]);
    expect(begun(ids(1, 2), ids(2))).toEqual([1]);
    expect(begun(ids(1, 2), ids(1, 2))).toEqual([]);
    expect(begun(ids(), ids(1))).toEqual([]);
  });

  it(WHOLE ? 'the whole sample: three levels and the one below them, two builds, two seeds, each level whole' : 'a minute of the sample\'s first level and one of the level below the table\'s: every file the director sent is counted once, in one place', () => {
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
      // THE MEASURE in these rides: Acolytes arrived, no fewer than the files; under a cap of one the brackets
      // stood apart while other Acolytes arrived.
      expect(s.arrivals).toBeGreaterThanOrEqual(s.requests);
      expect(low.arrivals).toBeGreaterThanOrEqual(low.requests);
      expect(low.drought.bracketS).toBeGreaterThan(0);
      expect(low.drought.bracketS).toBeLessThanOrEqual(low.longestGapS);
      // THE HOOKS, on the same level with the new save's build (its bodies live to strike; the ride ends
      // with the rider): Hooks were completed, some of them the first Hook of a body that came in a
      // visible file and some not. This ride is laid at the view of 1 BY NAME (the lead's rule of Dec 5, 2026,
      // 7:55 PM MT, (ii)): a Hook completed within the minute is the luck of the bed's rider, who keeps off
      // every body within a quarter of the view's width (tests/sim/integration/bed.ts, EveryTickRider) and so
      // rides another ride at each view. STATED, a probe of the same ride with `field_zoom_start` laid at
      // 0.75 over the data, no test holds it: no Hook begun in the minute (8 at a view of 1), 2 in three
      // minutes (12); no gate of the rules held one (78 of 79 Swarmers on screen, none under the HUD, no start
      // held for a way out). The two rides above stand on the data's own start: files come at either view.
      const hooked = rideShare(lowLevel(), BED_SEEDS[0], 'new', MINUTE, ZOOM_NONE);
      sound(hooked);
      expect(hooked.hooks.all).toBeGreaterThan(0);
      expect(hooked.hooks.filed).toBeGreaterThan(0);
      expect(hooked.hooks.firstOfFiled).toBeGreaterThan(0);
      expect(hooked.hooks.firstOfFiled).toBeLessThan(hooked.hooks.all);
      expect(hooked.hooks.shapes).toBeGreaterThan(0);
      expect(hooked.firstHookPct).toBeCloseTo((hooked.hooks.firstOfFiled / hooked.hooks.all) * PERCENT);
      return;
    }
    const row = planRow();
    const lines = [`The plan's row: ${row.sharePct[0]} to ${row.sharePct[1]}% of file requests enter as files; ${row.startsPerMinute[0]} to ${row.startsPerMinute[1]} visible starts a minute.`];
    const out = join(import.meta.dirname, '..', '..', '..', 'out', 'work');
    mkdirSync(out, { recursive: true });
    let passed = 0;
    const rides: Share[] = [];
    for (const build of ['new', 'late'] as Build[]) {
      for (const seed of BED_SEEDS) {
        for (const level of [...sampleLevels(), lowLevel()]) {
          if (passed++ < SKIP) continue;
          const s = rideShare(level, seed, build);
          sound(s);
          rides.push(s);
          lines.push(shareLine(s));
          writeFileSync(join(out, 'formation-share.txt'), `${lines.join('\n')}\n`);
        }
      }
    }
    for (const build of ['new', 'late'] as Build[]) {
      for (const level of [...sampleLevels(), lowLevel()]) {
        const of = rides.filter((s) => s.build === build && s.level === level);
        if (of.length > 0) lines.push(together(of));
      }
    }
    writeFileSync(join(out, 'formation-share.txt'), `${lines.join('\n')}\n`);
    // The grid's starts are counted: a whole sample holds a Lancer's or a Cantor's minute.
    if (SKIP === 0) expect(rides.reduce((n, s) => n + s.bolts + s.rams, 0)).toBeGreaterThan(0);
  }, LIMIT);
});
