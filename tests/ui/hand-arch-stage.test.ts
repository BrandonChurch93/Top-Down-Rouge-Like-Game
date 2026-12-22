// Only the surface records instead of drawing. The deal, page and credit are real.
import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { Composed } from '../../src/ui/compose';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { words } from '../../src/ui/words';
import { handLimit, handPicture, SEED, toHand, windowOf } from '../app/helpers';

function hand(core: Core) {
  const overlay = core.state()?.run.overlay;
  return overlay?.kind === 'hand' ? overlay : null;
}

function until(core: Core, done: () => boolean) {
  for (let n = 0; n < handLimit() && !done(); n++) core.step();
  expect(done()).toBe(true);
}

function picture(core: Core) {
  const { page, frame } = handPicture(core);
  expect(frame).not.toBeNull();
  const line = page.items.find(item => item.kind === 'text' && item.text.replace(/\s+/g, ' ').trim() === words(FIRST_CARD));
  expect(line?.alpha).toBeGreaterThan(0);
  return { page, frame: frame! };
}

function open() {
  const core = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
  toHand(core);
  until(core, () => core.ui().handMoment?.name === 'rest');
  expect(hand(core)?.handNo).toBe(FIRST);
  const shown: Composed[] = [];
  const surface = {
    visible: () => true,
    render(page: Composed) { shown.push(page); return page; },
  };
  return { core, shown, surface, ...picture(core) };
}

function interrupt(core: Core) {
  const facts = () => ({
    hand: hand(core), charges: core.state()!.charges, gate: core.state()!.run.gateTick,
    moment: core.ui().handMoment, replay: core.replay(),
  });
  const before = structuredClone(facts());
  core.setControllerLost(true);
  expect(core.screen().id).toBe('controller_lost');
  expect(core.ui().controllerLost).toBe(true);
  expect(core.act('run.ctrl.lost_resume')).toBe('screen');
  expect(core.ui().controllerLost).toBe(false);
  expect(core.screen().id).not.toBe('controller_lost');
  expect(facts()).toEqual(before);
}

function close(core: Core) {
  const seen = () => (core.ui().lessonsSeen ?? []).filter(key => key === FIRST_CARD || key === CARD_TOOLS);
  expect(seen()).toEqual([]);
  expect(core.act('card:0')).toBe('input');
  until(core, () => hand(core)?.handNo !== FIRST);
  expect(core.state()!.run.end).toBeNull();
  return seen();
}

it('Controller loss and Resume inside one render deny the interrupted word', () => {
  const { core, page, frame, surface, shown } = open();
  frame.submit(page, { ...surface, render(p) {
    const drawn = surface.render(p);
    interrupt(core);
    return drawn;
  } });
  expect(shown).toHaveLength(1);
  expect(shown[0]).toBe(page);
  expect(close(core)).toEqual([]);
});

it('Submitting the pre-loss page only after Resume cannot earn the word', () => {
  const { core, page, frame, surface, shown } = open();
  interrupt(core);
  frame.submit(page, surface);
  expect(shown[0]).toBe(page);
  expect(close(core)).toEqual([]);
});

it('A newly prepared page earns the word immediately after controller Resume', () => {
  const { core, page, surface, shown } = open();
  interrupt(core);
  const fresh = picture(core);
  expect(fresh.page).not.toBe(page);
  fresh.frame.submit(fresh.page, surface);
  expect(shown[0]).toBe(fresh.page);
  expect(close(core)).toEqual([FIRST_CARD]);
});

it('Controller loss does not erase a word already shown on this hand', () => {
  const { core, page, frame, surface, shown } = open();
  frame.submit(page, surface);
  expect(shown[0]).toBe(page);
  interrupt(core);
  expect(close(core)).toEqual([FIRST_CARD]);
});

it('A submission under Pause earns nothing when the decision reopens', () => {
  const { core, page, frame, surface, shown } = open();
  expect(core.act('pause')).not.toBe('none');
  core.step();
  expect(core.screen().id).toBe('pause');
  frame.submit(page, surface);
  expect(shown[0]).toBe(page);
  expect(core.act('run.pause.resume')).toBe('input');
  core.step();
  expect(core.state()!.run.pause).toBeNull();
  expect(core.state()!.run.gateTick).toBeLessThan(hand(core)!.inputFrom);
  until(core, () => core.ui().handMoment?.name === 'rest' && core.state()!.run.gateTick >= hand(core)!.inputFrom);
  expect(close(core)).toEqual([]);
});
