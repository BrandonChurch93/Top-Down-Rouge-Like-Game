// Composition is not submission. No game, renderer, account or save is mounted.
// The legacy page-style check in tests/app/first-hand-lesson.test.ts treats a
// composed word as shown. This witness separates those two boundaries.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { handLessonLaid } from '../../src/ui/binders/first-hand-lesson';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import type { LayoutFile } from '../../src/ui/layouts';
import { words } from '../../src/ui/words';
import { composed, handLimit, SEED, windowOf } from '../app/helpers';

it('Closing a composed first hand without a visible submission keeps its lessons unseen', () => {
  const core = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
  const hand = () => {
    const overlay = core.state()?.run.overlay;
    return overlay?.kind === 'hand' ? overlay : null;
  };
  const seen = () => (core.ui().lessonsSeen ?? []).filter(key => key === FIRST_CARD || key === CARD_TOOLS);
  core.act('menu.title.ride');
  for (let n = 0; n < handLimit(); n++) {
    const open = hand();
    const frame = core.ui().handMoment;
    if (open && core.state()!.run.gateTick >= open.inputFrom && (!frame || frame.name === 'rest')) break;
    core.step();
  }
  expect(core.layout().family).toBe('sideways_phone');
  expect(hand()?.handNo).toBe(FIRST);
  const state = core.state()!;
  const open = hand()!;
  expect(state.run.gateTick).toBeGreaterThanOrEqual(open.inputFrom);
  expect(open.cards.length).toBeGreaterThan(0);
  const cards = structuredClone(open.cards);
  const before = seen();
  expect(before).toEqual([]);
  const ui = core.ui();
  const laid = handLessonLaid(state, ui, core.screen(), core.layout().family, core.store.textSizePct());
  expect(laid).toContain(FIRST_CARD);
  const page = composed(core);
  expect(page.controls.some(control => control.id === 'card:0')).toBe(true);
  expect(page.items.some(item => item.kind === 'text' && item.alpha > 0
    && item.text.replace(/\s+/g, ' ').trim() === words(FIRST_CARD))).toBe(true);

  // Separate, modeled 125% Hold control on a generated sample, not the page.
  // Neither a bound candidate nor the absence of one tells the core to save.
  const sample = JSON.parse(readFileSync('src/ui/laid/level_up/hand_standard_sideways_phone_t125.json', 'utf8')) as LayoutFile;
  const original = structuredClone(sample);
  const elements = structuredClone(sample.elements);
  const candidates = bindGeneratedLesson(elements, sample, state, ui);
  expect(candidates.map(el => el.text_key)).toEqual([FIRST_CARD, CARD_TOOLS]);
  const held = structuredClone(sample.elements);
  expect(bindGeneratedLesson(held, sample, state, { ...ui, handMode: 'hold' })).toEqual([]);
  expect(held).toEqual(original.elements);
  expect(sample).toEqual(original);
  expect(open.cards).toEqual(cards);
  expect(seen()).toEqual(before);

  expect(core.act('card:0')).toBe('input');
  expect(seen()).toEqual(before);
  for (let n = 0; n < handLimit() && hand()?.handNo === FIRST; n++) core.step();
  expect(hand()?.handNo).not.toBe(FIRST);
  expect(core.state()!.run.end).toBeNull();
  expect(seen(), 'No first-hand words were submitted to a visible frame').toEqual(before);
});
