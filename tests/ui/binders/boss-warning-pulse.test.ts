// The pulse of the boss warning's red edge (the lead's order of Dec 5, 2026, 12:22 PM MT; game-plan/SCREENS-run.md
// l.943, "a soft danger-red edge vignette pulsing at most once per second (no rapid strobe)";
// game-plan/ENEMIES-bosses.md l.58, "a soft vignette that pulses once a second (three pulses, never faster";
// game-plan/GAME-PLAN-settings.md l.96, Flashing on: "boss warning edge vignette pulse (up to 1/s)", and under
// Reduce Motion "Removes bright rim flares and vignette pulses"). Before this the edge stood steady in every
// setting: no pulse was built. Held here, on the binder as the page calls it (`bound`), a step at a time
// through the whole warning:
//   with Flashing on, the edge swells and falls: as many peaks as the warning's seconds hold at the data's
//   `flash_vignette_pulse_max_per_s`, no two nearer than that rate lets, never over the layout's own strength
//   and never at nothing between two pulses;
//   under Reduce Motion, with Flashing reduced, with Flashing off and with no word given, no pulse: the edge
//   stands at the layout's own strength at every step, so nobody loses the warning;
//   what is composed of it (the edge's bands) is drawn at that strength, in each family;
//   the first boss's lesson, which stands over the first warning a player meets, pulses the same.
// No number of the game is typed: the rate, the warning's length and the setting's words are read by name.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { proseNumber, views } from '../../../src/data/views';
import { buildData, stepHz, ticksOf } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import { each } from '../../../src/ui/bind';
import { bound } from '../../../src/ui/bound';
import { edgeBands } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { isEdgeBand } from '../fit/edge-band';
import { FAMILIES, layout, runState, warn } from './boss_helpers';
import { composedOf } from './g2-kit';

const data = buildData();
/** The words of the player's flashing in the order of the plan's row, and its first (the plan's Flashing on). */
const WORDS: readonly string[] = views.hitFlashMostPerS.order;
const ON = WORDS[0]!;
/** The most pulses a second, and the warning's length: the plan's, by name. */
const PER_S = proseNumber('flash_vignette_pulse_max_per_s');
const WARNING_S = data.number('boss_warning_s');
const WARNING_TICKS = ticksOf(WARNING_S);
/** Less than this of a strength is the arithmetic's own. */
const NEAR = 1e-9;
/** A box of the test's own: `edgeBands` is asked only whether a fill is an edge. */
const UNIT = { x: 0, y: 0, width: 1, height: 1 };

const isEdge = (el: LayoutElement): boolean => el.fill !== undefined && edgeBands(el.fill, UNIT, 1) !== null;
const edgesOf = (file: LayoutFile): LayoutElement[] => [...each(file.elements)].filter(isEdge);

/** A run whose first fight's warning has just begun. */
function warned(): State {
  const state = runState();
  warn(state, 0);
  state.boss!.warningUntil = state.clock.tick + WARNING_TICKS;
  return state;
}

/** The file as the page lays it at `step` steps into the warning, the flashing's word given as the app gives it. */
function laidAt(screen: string, file: LayoutFile, state: State, step: number, flashing?: string): LayoutFile {
  const began = state.boss!.warningUntil - WARNING_TICKS;
  state.clock.tick = began + step;
  try { return bound(screen, file, state, freshRunUi(), true, undefined, undefined, flashing); } finally { state.clock.tick = began; }
}

/** The share of its own strength the edge stands at, at each step of the warning. */
function strengths(screen: string, file: LayoutFile, state: State, flashing?: string): number[] {
  const own = edgesOf(file).map((el) => el.opacity ?? 1);
  expect(own.length).toBeGreaterThan(0);
  const out: number[] = [];
  for (let step = 0; step < WARNING_TICKS; step++) {
    const now = edgesOf(laidAt(screen, file, state, step, flashing)).map((el, i) => (el.opacity ?? 1) / own[i]!);
    // Every edge of the file stands at the same share.
    for (const share of now) expect(share).toBeCloseTo(now[0]!);
    out.push(now[0]!);
  }
  return out;
}

/** The steps at which the strength stands over the step before and not under the step after. */
const peaksOf = (s: readonly number[]): number[] => s.flatMap((v, i) => i > 0 && i < s.length - 1 && v > s[i - 1]! + NEAR && v >= s[i + 1]! - NEAR ? [i] : []);

describe('the pulse of the boss warning\'s edge', () => {
  const file = layout('boss_warning', 'warning_giant');

  it('with Flashing on the edge swells and falls: a peak for each second of the warning at the plan\'s rate, never faster, never over its own strength, never at nothing', () => {
    const s = strengths('boss_warning', file, warned(), ON);
    const peaks = peaksOf(s);
    console.log(`pulse: ${peaks.length} peaks in ${WARNING_TICKS} steps (${WARNING_S} s at ${PER_S} a second), at the steps ${peaks.join(', ')}; strength from ${Math.min(...s)} to ${Math.max(...s)}`);
    expect(peaks.length).toBe(PER_S * WARNING_S);
    for (let i = 1; i < peaks.length; i++) expect(peaks[i]! - peaks[i - 1]!).toBeGreaterThanOrEqual(stepHz() / PER_S);
    // In any one second, no more peaks than the rate.
    for (let from = 0; from + stepHz() <= s.length; from++) expect(peaks.filter((p) => p >= from && p < from + stepHz()).length).toBeLessThanOrEqual(PER_S);
    expect(Math.max(...s)).toBeLessThanOrEqual(1 + NEAR);
    expect(Math.max(...s)).toBeCloseTo(1);
    expect(Math.min(...s)).toBeGreaterThan(0);
    // It falls between two peaks, and not to nothing.
    for (let i = 1; i < peaks.length; i++) {
      const between = Math.min(...s.slice(peaks[i - 1]!, peaks[i]!));
      expect(between).toBeLessThan(s[peaks[i]!]!);
      expect(between).toBeGreaterThan(0);
    }
  });

  it('no pulse under Reduce Motion, with Flashing reduced, with Flashing off, or with no word given: the edge stands at its own strength at every step', () => {
    const calm = warned();
    calm.options = { ...calm.options, reduceMotion: true };
    const cases: [string, State, string | undefined][] = [
      ['Reduce Motion, Flashing on', calm, ON],
      ...WORDS.filter((word) => word !== ON).map((word): [string, State, string] => [`Flashing ${word}`, warned(), word]),
      ...WORDS.filter((word) => word !== ON).map((word): [string, State, string] => [`Reduce Motion, Flashing ${word}`, calm, word]),
      ['no word given', warned(), undefined],
    ];
    expect(WORDS.filter((word) => word !== ON).length).toBe(WORDS.length - 1);
    expect(cases.length).toBeGreaterThan(WORDS.length);
    for (const [what, state, word] of cases) {
      const s = strengths('boss_warning', file, state, word);
      expect([Math.min(...s), Math.max(...s)], what).toEqual([1, 1]);
      // The edge is shown: nobody loses the warning.
      for (const el of edgesOf(laidAt('boss_warning', file, state, 0, word))) expect(el.hidden, what).not.toBe(true);
    }
  });

  it('what is composed of the edge is drawn at the pulse\'s strength, in each family: stronger at a peak than between two, and there still', () => {
    const state = warned();
    const peaks = peaksOf(strengths('boss_warning', file, state, ON));
    expect(peaks.length).toBeGreaterThan(1);
    const peak = peaks[0]!;
    const trough = Math.round((peaks[0]! + peaks[1]!) / 2);
    for (const family of FAMILIES) {
      const of = layout('boss_warning', 'warning_giant', family);
      const fills = edgesOf(of).map((el) => el.fill!);
      const drawn = (step: number, word?: string): number[] => composedOf(laidAt('boss_warning', of, state, step, word)).items
        .flatMap((item) => item.kind !== 'text' && item.wash !== undefined && isEdgeBand(fills, item.rect, item.wash) ? [item.alpha] : []);
      const [high, low, steady] = [drawn(peak, ON), drawn(trough, ON), drawn(trough)];
      expect(high.length, family).toBeGreaterThan(0);
      expect(low.length, family).toBe(high.length);
      high.forEach((alpha, i) => {
        expect(alpha, family).toBeCloseTo(steady[i]!);
        expect(low[i]!, family).toBeLessThan(alpha);
        expect(low[i]!, family).toBeGreaterThan(0);
      });
    }
  });

  it('the first boss\'s lesson, over the first warning a player meets, pulses as the warning does and stands steady as it does', () => {
    const state = warned();
    const lesson = layout('teach_captions', 'teach_first_boss');
    const on = strengths('teach_captions', lesson, state, ON);
    expect(on).toEqual(strengths('boss_warning', file, state, ON));
    expect(peaksOf(on).length).toBe(PER_S * WARNING_S);
    const steady = strengths('teach_captions', lesson, state);
    expect([Math.min(...steady), Math.max(...steady)]).toEqual([1, 1]);
  });
});
