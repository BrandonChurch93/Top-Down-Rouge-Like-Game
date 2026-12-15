// The core math's builder's Q7 (cm225; the lead's pb83 (5): "no number is typed in src"): the numbers of the
// sound's mix the plan writes only in its words, in game-plan/SOUND.md: the two ends of the random rate and the
// loudness a varied sound may move by (part 5.4's line of the takes), how far the music drops under a warning and
// the level-up hand and how long it takes to come back (the line of the ducking), and the drop while the Pause
// panel is open, which the plan writes as the same value a second time. Each is held here to the plan's own words.
// Every expected value is read from the made data; none is typed here.
//
// NOT HELD, each said: WHICH sounds are varied ("hits, shots and footfalls": the list has no column for it; a pick
// for the lead); "and further under the chest" and the dulling on Pause (the plan gives no number); the pitch steps
// of chained pickups and a family's pitch by body size (not asked).
//
// THE UNIT: the reader of the plan's words knows no dB, so `views.prose[name].unit` is empty for the three drops and
// moves; the unit stands in the name and in the plan's words, and is held here by the words.
import { describe, expect, it } from 'vitest';
import { proseNumber, views } from '../../src/data/index';
import type { ProseValueName } from '../../src/data/index';

import viewsProvenance from '../../src/data/provenance/views.json';

const numbersOf = (text: string): number[] => (text.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These read the made data.
const READS_MADE_DATA_MS = 60_000;

const provenance = viewsProvenance.prose.values as Record<string, { file: string; line: number; words: string; agreesWith?: string }>;
const PLAN = 'game-plan/SOUND.md';
const RATE_MIN: ProseValueName = 'sound_varied_rate_min';
const RATE_MAX: ProseValueName = 'sound_varied_rate_max';
const LOUDNESS: ProseValueName = 'sound_varied_loudness_dB';
const DROP: ProseValueName = 'sound_music_drop_dB';
const RECOVER: ProseValueName = 'sound_music_drop_recover_s';
const PAUSE_DROP: ProseValueName = 'sound_music_pause_drop_dB';
const ALL = [RATE_MIN, RATE_MAX, LOUDNESS, DROP, RECOVER, PAUSE_DROP];

describe('the numbers of the sound\'s mix the plan writes only in its words (Q7 of the core math\'s builder)', () => {
  it('holds each by name, read from the prose of the sound\'s plan, with its line and the plan\'s words', () => {
    for (const n of ALL) {
      const v = views.prose[n], p = provenance[n];
      expect(v, n).toBeDefined();
      expect(p, n).toBeDefined();
      expect(v.readFromProse, n).toBe(true);
      expect(p!.file, n).toBe(PLAN);
      expect(p!.line, n).toBeGreaterThan(0);
      expect(v.raw.includes(p!.words), n).toBe(true);
      expect(Number.isFinite(proseNumber(n)) && proseNumber(n) > 0, n).toBe(true);
    }
  }, READS_MADE_DATA_MS);

  it('gives the two ends of the random rate from one line, the slower first, and they lie on either side of the take\'s own rate', () => {
    const min = provenance[RATE_MIN]!, max = provenance[RATE_MAX]!;
    expect([min.line, min.words]).toEqual([max.line, max.words]);
    expect(min.words).toMatch(/random rate between/);
    expect(numbersOf(min.words)).toEqual([proseNumber(RATE_MIN), proseNumber(RATE_MAX)]);
    // a rate of 1 is the take as it was made: the range holds it inside
    expect(proseNumber(RATE_MIN)).toBeLessThan(1);
    expect(proseNumber(RATE_MAX)).toBeGreaterThan(1);
  }, READS_MADE_DATA_MS);

  it('gives the loudness a varied sound may move by, in dB, from the same line as the rate', () => {
    const p = provenance[LOUDNESS]!;
    expect(p.line).toBe(provenance[RATE_MIN]!.line);
    expect(p.words).toMatch(/of loudness/);
    expect(numbersOf(p.words)).toEqual([proseNumber(LOUDNESS)]);
    expect(p.words).toContain(`${proseNumber(LOUDNESS)} dB`);
  }, READS_MADE_DATA_MS);

  it('gives the drop of the music under a warning and the level-up hand, in dB, and the time it takes to come back, from one line', () => {
    const drop = provenance[DROP]!, back = provenance[RECOVER]!;
    expect(drop.words).toMatch(/under a warning and the level-up hand/);
    expect(numbersOf(drop.words)).toEqual([proseNumber(DROP)]);
    expect(drop.words).toContain(`${proseNumber(DROP)} dB`);
    expect(back.line).toBe(drop.line);
    expect(back.words).toMatch(/second to recover/);
  }, READS_MADE_DATA_MS);

  it('gives the drop while the Pause panel is open from its own line, and the pipeline holds it to the drop under the level-up hand', () => {
    const pause = provenance[PAUSE_DROP]!;
    expect(pause.line).not.toBe(provenance[DROP]!.line);
    expect(pause.words).toMatch(/the value under the level-up hand/);
    expect(numbersOf(pause.words)).toEqual([proseNumber(PAUSE_DROP)]);
    expect(pause.words).toContain(`${proseNumber(PAUSE_DROP)} dB`);
    expect(pause.agreesWith).toBe(DROP);
    expect(proseNumber(PAUSE_DROP)).toBe(proseNumber(DROP));
  }, READS_MADE_DATA_MS);
});
