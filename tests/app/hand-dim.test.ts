// THE DIM OF THE LEVEL UP MOMENT COMES AND LIFTS ON THE PICTURE (kit/addenda/037, rule 11: "the field dims to
// 40%", rule 12: "the dim lifts"; the lead's order of Dec 6, 2026, 10:11 AM MT: "YOUR ROWS: THE WIRING ..., the
// dim's coming and lift"; the ruling mailed by the cards and chests builder, 10:22 AM MT: "UNDER LEVEL UP THE
// FIELD KEEPS level_up_field_light ... OF ITS LIGHT ... styles.json dim_layer_play ... STAYS for every other
// overlay").
//
// The wiring gives the field's light of every step (`RunFacts.handMoment.parts.field`,
// tests/app/hand-wiring.test.ts). What is held here is the PICTURE: the hand as the page lays and composes it
// (tests/app/helpers.ts `composed`: the binder, then the composer) holds one layer over the whole window, and
// that layer takes from the field exactly the light the step says is gone:
//  - THE ENTRANCE: nothing taken on the hand's first step, more on no step less, and at the entrance's end
//    all the setting takes; it comes over more than one picture.
//  - THE CHOICE: the light returns; never less of it from one step to the next, and more at the end than at rest.
//  - NO MOMENT COUNTED (a driven page, a still, a tool): the hand's layer takes what the setting takes, so the
//    hand at rest is one picture on every page.
//  - EVERY OTHER OVERLAY keeps the style's own layer: Pause over the ride is `dim_layer_play` as styles.json
//    says it.
// The light is read from the moment's own reader (src/app/hand-moment/data.ts) and the style from styles.json;
// no number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { partsData } from '../../src/app/hand-moment/data';
import { parsePaint } from '../../src/ui/compose';
import type { HandMomentNow } from '../../src/ui/hand-moment';
import styles from '../../src/data/ui/styles.json';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES, composed, stepTo, windowOf } from './helpers';

/** Shares: the whole and none. Units, no numbers of the game. */
const WHOLE = 1;
const NONE = 0;
/** How near two shares are the same share: the digits a sum of two halves keeps. */
const DIGITS = 9;
const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const FIRST_CARD = 'card:0';
const PAUSE = 'pause';
/** The windows of the showcase (config/showcase.json holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const page = (window: string, moment: boolean): Core => createCore({ window: windowOf(window), seed: SEED, ...(moment ? { handMoment: true } : {}) });
const momentOf = (core: Core): HandMomentNow | null => core.ui().handMoment ?? null;
/** The light the setting leaves the field under the hand, by the moment's own reader. */
const settled = (): number => partsData().fieldLight;
/** The style's own layer over live play: how much of the light it takes. */
const styled = (): number => parsePaint((styles as unknown as Record<string, { color: string }>).dim_layer_play!.color)!.alpha;

/**
 * How much of the field's light the picture takes: the strength of every layer that covers the whole window,
 * each as the composer laid it (its colour's own strength by the layer's). The layers found, so that a test
 * can say there is one.
 */
function taken(core: Core): number[] {
  const lay = core.layout();
  return composed(core).items.flatMap((item) => (item.kind === 'rect' && item.fill !== null && item.rect.width >= lay.widthPx && item.rect.height >= lay.heightPx ? [item.fill.alpha * item.alpha] : []));
}

describe('the dim of the Level Up moment, on the picture the page lays', () => {
  it.each(WINDOWS)('%s: through the entrance the hand\'s one layer takes the light the step says is gone, from none to the setting\'s; through the choice it gives it back', (window) => {
    const core = page(window, true);
    core.act(RIDE);
    stepTo(core, HAND);
    const coming: number[] = [];
    while (momentOf(core)?.name === 'entrance') {
      const layers = taken(core);
      expect(layers.length, `${window}: the layers over the whole window on step ${momentOf(core)!.step} of the entrance`).toBe(1);
      expect(layers[0], `${window}: step ${momentOf(core)!.step} of the entrance`).toBeCloseTo(WHOLE - momentOf(core)!.parts.field, DIGITS);
      coming.push(layers[0]!);
      expect(core.step()).toBe(true);
    }
    expect(coming.length).toBeGreaterThan(0);
    expect(coming[0]).toBeCloseTo(NONE, DIGITS);
    for (let i = 1; i < coming.length; i++) expect(coming[i]!, `${window}: step ${i} of the entrance takes no less than the step before`).toBeGreaterThanOrEqual(coming[i - 1]!);
    expect(coming[coming.length - 1]).toBeCloseTo(WHOLE - settled(), DIGITS);
    expect(new Set(coming.map((dark) => dark.toFixed(DIGITS))).size, `${window}: the dim comes over more than one picture`).toBeGreaterThan(2);

    // At rest: the setting's light, on the step a press is taken.
    while (momentOf(core)?.name !== 'rest') expect(core.step()).toBe(true);
    expect(taken(core)).toHaveLength(1);
    expect(taken(core)[0]).toBeCloseTo(WHOLE - settled(), DIGITS);

    // The choice: the light returns.
    expect(core.act(FIRST_CARD)).not.toBe('none');
    core.step();
    const lifting: number[] = [];
    while (momentOf(core)?.name === 'choice') {
      const layers = taken(core);
      expect(layers.length, `${window}: the layers over the whole window on step ${momentOf(core)!.step} of the choice`).toBe(1);
      expect(layers[0], `${window}: step ${momentOf(core)!.step} of the choice`).toBeCloseTo(WHOLE - momentOf(core)!.parts.field, DIGITS);
      lifting.push(layers[0]!);
      expect(core.step()).toBe(true);
    }
    expect(lifting.length).toBeGreaterThan(0);
    for (let i = 1; i < lifting.length; i++) expect(lifting[i]!, `${window}: step ${i} of the choice takes no more than the step before`).toBeLessThanOrEqual(lifting[i - 1]!);
    expect(lifting[lifting.length - 1]!).toBeLessThan(WHOLE - settled());
  });

  it.each(WINDOWS)('%s: a page that counts no moment lays the hand\'s layer at the setting\'s light, and Pause keeps the style\'s own', (window) => {
    const core = page(window, false);
    core.act(RIDE);
    // Pause over the ride, before any hand: the style's layer.
    core.step();
    expect(core.act(PAUSE)).not.toBe('none');
    core.step();
    expect(core.screen().id).toBe(PAUSE);
    expect(taken(core)).toContain(styled());
    expect(core.act('run.pause.resume')).not.toBe('none');
    core.step();
    stepTo(core, HAND);
    expect(core.ui().handMoment ?? null).toBeNull();
    expect(taken(core)).toHaveLength(1);
    expect(taken(core)[0]).toBeCloseTo(WHOLE - settled(), DIGITS);
    // The two are not one number: the test would hold nothing if the setting took what the style takes.
    expect(WHOLE - settled()).not.toBeCloseTo(styled(), DIGITS);
  });
});
