// THE WORDS LEVEL UP DROP IN, AND REDUCE MOTION'S SLOT IS LIT, ON THE PICTURE THE PAGE LAYS (kit/addenda/037,
// rule 11: the words "drop in" through the sizes of `level_up_heading_scales`; rule 14: "the slot is lit, with
// no flight"; the lead's order of Dec 6, 2026, 12:16 PM MT: the drop of the words and the flight are drawn by
// the second screens helper's src/ui/binders/hand-parts.ts, and the apps builder's line gives it the moment).
//
// tests/ui/binders/hand-words.test.ts and hand-flight.test.ts hold the function share by share. What is held
// here is the ONE LINE of src/ui/binders/level_up.ts, `handParts(elements, moment?.parts, steady, moment)`:
// the picture the page lays (tests/app/helpers.ts `composed`) is drawn from the frame the app counts:
//  - THE WORDS: on a step whose frame says no words, the title is not on the picture; on a step whose frame
//    says the words in their fall, they stand over their place of rest; at rest they stand in it.
//  - WHO WAS CHOSEN, under Reduce Motion: on a step of the choice whose frame says `slotLit`, the picture
//    holds a ring of the kit's gold (src/data/ui/styles.json `focus_ring`) that the hand at rest does not.
//  - NO MOMENT COUNTED: the title stands at rest on the hand's first step.
// No number of the game is typed here: the words are the text plan's, the ring the kit's, the places the
// picture's own.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { parsePaint } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { HandMomentNow } from '../../src/ui/hand-moment';
import { words } from '../../src/ui/words';
import styles from '../../src/data/ui/styles.json';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES, composed, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const FIRST_CARD = 'card:0';
const TITLE = 'run.card.title';
const WHOLE = 1;
/** The windows of the showcase (config/showcase.json holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const page = (window: string, options: { handMoment?: boolean; deviceReduceMotion?: boolean }): Core => createCore({ window: windowOf(window), seed: SEED, ...options });
const momentOf = (core: Core): HandMomentNow | null => core.ui().handMoment ?? null;
type Words = Extract<Item, { kind: 'text' }>;
/** The title's words on the picture: as the text plan says them, whatever their case on the face. */
function titles(core: Core): Words[] {
  const said = words(TITLE).toLowerCase();
  return composed(core).items.flatMap((item) => (item.kind === 'text' && item.text.toLowerCase() === said ? [item] : []));
}
/** The rings of the kit's gold on the picture: a stroke of that colour about nothing filled. */
function goldRings(core: Core): number {
  const gold = parsePaint(styles.focus_ring.gold)!.color;
  return composed(core).items.filter((item) => item.kind !== 'text' && item.fill === null && item.stroke !== null && item.stroke.color === gold && item.piece === undefined).length;
}

describe('the frame of the Level Up moment, on the picture the page lays', () => {
  it.each(WINDOWS)('%s: no title where the frame says no words; over its rest in its fall; in its place at rest', (window) => {
    const core = page(window, { handMoment: true });
    core.act(RIDE);
    stepTo(core, HAND);
    const none: number[] = [];
    const falling: { top: number; middle: number }[] = [];
    while (momentOf(core)?.name === 'entrance') {
      const said = momentOf(core)!.stage.words;
      const drawn = titles(core);
      if (said === null) none.push(drawn.length);
      else if (said.fall < WHOLE && drawn.length > 0) falling.push({ top: drawn[0]!.rect.y, middle: drawn[0]!.rect.y + drawn[0]!.rect.height / (WHOLE + WHOLE) });
      expect(core.step()).toBe(true);
    }
    while (momentOf(core)?.name !== 'rest') expect(core.step()).toBe(true);
    const rest = titles(core);
    expect(rest.length, `${window}: the title at rest`).toBe(WHOLE);
    const middle = rest[0]!.rect.y + rest[0]!.rect.height / (WHOLE + WHOLE);
    expect(none.length + falling.length, `${window}: the entrance holds steps before the words rest`).toBeGreaterThan(0);
    expect(none.every((n) => n === 0), `${window}: the titles drawn on the ${none.length} steps whose frame says no words: ${none.join(' ')}`).toBe(true);
    expect(falling.length, `${window}: steps on which the words fall`).toBeGreaterThan(0);
    // The windows' pixels grow downward: over its rest is a smaller y.
    expect(falling.every((at) => at.middle <= middle), `${window}: the words never stand under their rest`).toBe(true);
    expect(falling.some((at) => at.middle < middle), `${window}: the words stand over their rest on some step of their fall`).toBe(true);
  });

  it.each(WINDOWS)('%s: under Reduce Motion the slot the chosen card fills is lit in the choice, and nothing is lit at rest', (window) => {
    const core = page(window, { handMoment: true, deviceReduceMotion: true });
    core.act(RIDE);
    stepTo(core, HAND);
    while (momentOf(core)?.name !== 'rest') expect(core.step()).toBe(true);
    const rest = goldRings(core);
    expect(core.act(FIRST_CARD)).not.toBe('none');
    core.step();
    const lit: number[] = [];
    while (momentOf(core)?.name === 'choice') {
      if (momentOf(core)!.parts.slotLit) lit.push(goldRings(core));
      expect(core.step()).toBe(true);
    }
    expect(lit.length, `${window}: steps of the choice whose frame says the slot lit`).toBeGreaterThan(0);
    expect(lit.every((n) => n === rest + WHOLE), `${window}: the gold rings on those steps, ${rest} at rest: ${lit.join(' ')}`).toBe(true);
  });

  it.each(WINDOWS)('%s: a page that counts no moment lays the title at rest on the hand\'s first step', (window) => {
    const core = page(window, {});
    core.act(RIDE);
    stepTo(core, HAND);
    expect(titles(core).length).toBe(WHOLE);
  });
});
