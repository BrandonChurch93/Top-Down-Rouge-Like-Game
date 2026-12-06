// THE SPARKS ARE STRUCK WITH THE WORDS (kit/addenda/044, rule 3: "The sparks are struck with the words. Their
// first step is `level_up_sparks_from_s`, the step on which the heading first stands at its largest size; their
// share 0 is the strike, and they live `level_up_sparks_s`. A test holds that the strike of the heading's easing
// and `level_up_sparks_from_s` lie within one step of the game's clock of each other. If the easing moves the
// strike, the setting moves by a newer addendum and not by a number in code."; rule 7 gives the test to the
// apps builder, who lent it here: the lead, Dec 6, 2026, 12:16 PM MT, "the strike is the step at which the
// easing of the words ... first stands at the second scale (level_up_heading_scales)").
//
// HOW IT IS HELD. No step and no length is typed. The words are the stage's own (src/app/hand-moment/stage.ts,
// `stageOf`: the sizes of `level_up_heading_scales`, each leg an even share of the fall, PICK P7) and the sparks
// the parts' own (src/app/hand-moment/parts.ts, `partsOf`), both asked frame by frame of one entrance, on the
// game's own lengths. THE STRIKE is the first step on which the words stand at the largest size they reach; the
// SPARKS' STEP is the first step on which a spark is alive. The older figure, the line of kit/addenda/037 that
// 044 set anew, is read from that addendum's own line and must be REFUSED by the same measure: that is what
// addendum 044 cured, and what a setting moved back would bring again.
//
// NOT HELD HERE: the easing the second screens helper lays over the stage's shares where he draws the words
// (src/ui/binders, his): when his function stands on a head this folder may read, it is asked here by name too.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { partsData, stageData } from '../../../src/app/hand-moment/data';
import type { Moment } from '../../../src/app/hand-moment/index';
import { partsOf } from '../../../src/app/hand-moment/parts';
import type { PartsData } from '../../../src/app/hand-moment/parts';
import { stageOf } from '../../../src/app/hand-moment/stage';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import { READS_MOMENT_DATA_MS } from './patience';

/** This file reads the data of the settings and an addendum as text: carried files. */
vi.setConfig({ testTimeout: READS_MOMENT_DATA_MS });

/** Counts: none, one step, the second of a list. Units, not numbers of the game. */
const NONE = 0;
const ONE_STEP = 1;
const SECOND = 1;
type Card = string;

const ROOT = join(import.meta.dirname, '..', '..', '..');
/** The addendum that first laid the sparks' wait, which addendum 044 set anew. */
const OLDER = 'kit/addenda/037-level-up-is-a-moment.md';
const SPARKS_FROM = 'level_up_sparks_from_s';

/** The entrance whole, moving: every step to the step the gate opens. */
const LENGTH = ticksOf(settingNumber('level_up_input_opens_s'));
const entrance = (step: number): Moment<Card> => ({ name: 'entrance', step, steps: LENGTH, since: step });
const stepsOfEntrance = Array.from({ length: LENGTH }, (_, step) => step);

/** The words' size on each step of the moving entrance; null where no words stand. */
const sizes = (): (number | null)[] => stepsOfEntrance.map((step) => stageOf(entrance(step), false, stageData()).words?.scale ?? null);
/** THE STRIKE: the first step on which the words stand at the largest size they reach. */
function strike(): number {
  const seen = sizes();
  const largest = Math.max(...seen.filter((size): size is number => size !== null));
  return seen.indexOf(largest);
}
/** THE SPARKS' STEP: the first step on which a spark is alive, on the lengths given; -1 where none ever is. */
const sparksStep = (d: PartsData): number => stepsOfEntrance.findIndex((step) => partsOf(entrance(step), NONE, false, d).sparks !== null);

describe('the strike of the words and the sparks (kit/addenda/044, rule 3)', () => {
  const d = partsData();

  it('the words reach their largest size once, at the second of `level_up_heading_scales`, inside the entrance', () => {
    const scales = stageData().headingScales;
    expect(scales.length).toBeGreaterThan(SECOND);
    // The second size is the largest: the words grow to it and settle back (rule 11 of addendum 037).
    expect(Math.max(...scales)).toBe(scales[SECOND]);
    const seen = sizes();
    const at = strike();
    expect(at).toBeGreaterThan(NONE);
    expect(at).toBeLessThan(LENGTH - ONE_STEP);
    // No step stands nearer the second size than the strike, and the words are smaller on each side of it.
    for (const size of seen) if (size !== null) expect(Math.abs(scales[SECOND]! - size)).toBeGreaterThanOrEqual(Math.abs(scales[SECOND]! - seen[at]!));
    expect(seen[at - ONE_STEP] ?? NONE).toBeLessThan(seen[at]!);
    expect(seen[at + ONE_STEP]!).toBeLessThan(seen[at]!);
  });

  it('the first spark is alive within one step of the strike, at its share 0, and none before', () => {
    const first = sparksStep(d);
    expect(first).toBeGreaterThanOrEqual(NONE);
    expect(first).toBe(ticksOf(d.sparksFromS));
    expect(Math.abs(first - strike())).toBeLessThanOrEqual(ONE_STEP);
    expect(partsOf(entrance(first), NONE, false, d).sparks!.share).toBe(NONE);
    for (let step = NONE; step < first; step += ONE_STEP) expect(partsOf(entrance(step), NONE, false, d).sparks).toBeNull();
  });

  it('refuses the older figure, the line of addendum 037 that 044 set anew: struck with the words\' first step, the sparks were out of step with the strike', () => {
    const line = new RegExp(`^- \`${SPARKS_FROM}\` = ([0-9.]+) s$`, 'm').exec(readFileSync(join(ROOT, OLDER), 'utf8'));
    expect(line, `${OLDER}: the line of ${SPARKS_FROM}`).not.toBeNull();
    const older = Number(line![ONE_STEP]);
    expect(older).not.toBe(d.sparksFromS);
    const first = sparksStep({ ...d, sparksFromS: older });
    expect(first).toBeGreaterThanOrEqual(NONE);
    expect(Math.abs(first - strike())).toBeGreaterThan(ONE_STEP);
  });
});
