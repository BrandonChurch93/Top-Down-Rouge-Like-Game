// THE CARDS OF THE LEVEL UP MOMENT RISE AND FALL ON THE PICTURE (kit/addenda/037, rule 11: "the three cards
// rise one after another; the tools fade in", rule 12: "the chosen card pulses, the other two fall away"; the
// lead's order of Dec 6, 2026, 10:15 AM MT: the second screens helper draws the hand's parts as one pure
// function, src/ui/binders/hand-parts.ts, and the apps builder "call[s] it in ONE line of level_up.ts when
// the wiring gives ui.handMoment").
//
// tests/ui/binders/hand-parts.test.ts holds the function share by share. What is held here is the ONE LINE:
// the picture the page lays and composes (tests/app/helpers.ts `composed`) is drawn by it from the frame the
// app counts:
//  - THE ENTRANCE: on the hand's first step no card stands; the cards on the picture never grow fewer; some
//    card stands under its rest on some step (it rises); at rest every card of the hand stands in its place.
//  - THE CHOICE: at its end fewer cards stand than at rest (the others have fallen away).
//  - NO MOMENT COUNTED (a driven page, a still, a tool): every card stands at rest on the hand's first step.
// No number of the game is typed here: the cards are the open hand's, the places the picture's own.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { HandMomentNow } from '../../src/ui/hand-moment';
import showcase from '../../config/showcase.json';
import { SEED, WINDOW_NAMES, composed, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const RIDE = 'menu.title.ride';
const FIRST_CARD = 'card:0';
/** A card's frame, by the kit's name of its part (the layouts' `card.frame.<state>`). */
const FRAME = 'card.frame';
/** The windows of the showcase (config/showcase.json holds a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');

const page = (window: string, moment: boolean): Core => createCore({ window: windowOf(window), seed: SEED, ...(moment ? { handMoment: true } : {}) });
const momentOf = (core: Core): HandMomentNow | null => core.ui().handMoment ?? null;
/** How many cards the rules' open hand holds. */
const held = (core: Core): number => {
  const overlay = core.state()!.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error(`No hand is open: ${JSON.stringify(overlay)}`);
  return overlay.cards.length;
};
/** The tops of the cards' frames on the picture, left to right. */
function frames(core: Core): number[] {
  return composed(core).items
    .flatMap((item) => (item.kind === 'rect' && item.piece?.part.startsWith(FRAME) === true ? [item.rect] : []))
    .sort((a, b) => a.x - b.x)
    .map((rect) => rect.y);
}

describe('the cards of the Level Up moment, on the picture the page lays', () => {
  it.each(WINDOWS)('%s: no card on the hand\'s first step, the cards rise to their rest and never grow fewer; at the choice\'s end fewer stand', (window) => {
    const core = page(window, true);
    core.act(RIDE);
    stepTo(core, HAND);
    const coming: number[][] = [];
    while (momentOf(core)?.name === 'entrance') {
      coming.push(frames(core));
      expect(core.step()).toBe(true);
    }
    while (momentOf(core)?.name !== 'rest') expect(core.step()).toBe(true);
    const rest = frames(core);
    expect(rest.length, `${window}: every card of the hand stands at rest`).toBe(held(core));
    expect(coming.length).toBeGreaterThan(0);
    expect(coming[0]!.length, `${window}: the cards on the hand's first step`).toBe(0);
    for (let i = 1; i < coming.length; i++) expect(coming[i]!.length, `${window}: step ${i} of the entrance shows no fewer cards than the step before`).toBeGreaterThanOrEqual(coming[i - 1]!.length);
    // A card stands under its rest on some step: it rises (the windows' pixels grow downward).
    const lowest = Math.max(...rest);
    expect(coming.some((tops) => tops.some((top) => top > lowest)), `${window}: a card stands under its rest on some step of the entrance`).toBe(true);

    expect(core.act(FIRST_CARD)).not.toBe('none');
    core.step();
    let last: number[] | null = null;
    while (momentOf(core)?.name === 'choice') {
      last = frames(core);
      expect(core.step()).toBe(true);
    }
    expect(last, `${window}: the choice was drawn`).not.toBeNull();
    expect(last!.length, `${window}: the cards at the choice's end`).toBeLessThan(rest.length);
  });

  it.each(WINDOWS)('%s: a page that counts no moment lays every card at rest on the hand\'s first step', (window) => {
    const core = page(window, false);
    core.act(RIDE);
    stepTo(core, HAND);
    expect(frames(core).length).toBe(held(core));
  });
});
