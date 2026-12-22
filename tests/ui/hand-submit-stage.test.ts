// The carried binder, composer, core and synchronous completion are real.
// Only the display is modeled: it records which page actually reached it.
import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { Composed } from '../../src/ui/compose';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { words } from '../../src/ui/words';
import { composed, handLimit, handPicture, presentHand, SEED, toHand, windowOf } from '../app/helpers';

function hand(core: Core) {
  const open = core.state()?.run.overlay;
  return open?.kind === 'hand' ? open : null;
}
function until(core: Core, done: () => boolean): void {
  for (let n = 0; n < handLimit() && !done(); n++) core.step();
  expect(done()).toBe(true);
}
function open() {
  const core = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
  toHand(core);
  until(core, () => core.ui().handMoment?.name === 'rest');
  expect(hand(core)?.handNo).toBe(FIRST);
  const { page, frame } = handPicture(core);
  expect(frame).not.toBeNull();
  const line = page.items.find(item => item.kind === 'text' && item.text.replace(/\s+/g, ' ').trim() === words(FIRST_CARD));
  expect(line?.alpha).toBeGreaterThan(0);
  const shown: Composed[] = [];
  const surface = {
    visible: () => true,
    render(picture: Composed) { shown.push(picture); return shown[shown.length - 1]!; },
  };
  return { core, page, line: line!, frame: frame!, shown, surface };
}
const seen = (core: Core) => (core.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
function close(core: Core): string[] {
  expect(seen(core)).toEqual([]);
  expect(core.act('card:0')).toBe('input');
  until(core, () => hand(core)?.handNo !== FIRST);
  expect(core.state()!.run.end).toBeNull();
  return seen(core);
}

it('Two submissions of one visible carried picture release one lesson only on close', () => {
  const { core, page, frame, surface, shown } = open();
  const cards = structuredClone(hand(core)!.cards);
  frame.submit(page, surface);
  frame.submit(page, surface);
  expect(shown).toHaveLength(2);
  expect(shown.every(p => p === page)).toBe(true);
  expect(hand(core)!.cards).toEqual(cards);
  expect(close(core)).toEqual([FIRST_CARD]);
});

it('A hidden draw or a render that throws cannot turn a prepared picture into credit', () => {
  const { core, page, frame, surface, shown } = open();
  frame.submit(page, { ...surface, visible: () => false });
  expect(shown[0]).toBe(page);
  expect(() => frame.submit(page, { ...surface, render() { throw new Error('surface lost'); } })).toThrow('surface lost');
  expect(close(core)).toEqual([]);
});

it('An equal copy and a different picture returned by the surface are not the sealed picture', () => {
  const { core, page, frame, surface, shown } = open();
  const copy = structuredClone(page);
  frame.submit(copy, surface);
  frame.submit(page, { ...surface, render: () => surface.render(copy) });
  expect(shown).toHaveLength(2);
  expect(shown.every(p => p === copy)).toBe(true);
  expect(close(core)).toEqual([]);
});

it('An opaque cover added over the exact composed word prevents release', () => {
  const { core, page, line, frame, surface } = open();
  if (line.kind !== 'text') throw new Error('no word');
  page.items.push({ kind: 'rect', rect: { ...line.rect }, fill: { ...line.color, alpha: 1 },
    stroke: null, strokeW: 0, radius: 0, alpha: 1 });
  frame.submit(page, surface);
  expect(close(core)).toEqual([]);
});

it('Pause and controller loss during render both deny the prepared word', () => {
  const { core, page, frame, surface, shown } = open();
  const { handNo, op } = hand(core)!;
  const cards = structuredClone(hand(core)!.cards);
  const charges = structuredClone(core.state()!.charges);
  function lost() {
    expect(core.ui().controllerLost).toBe(true);
    expect(core.screen().id).toBe('controller_lost');
  }
  function paused() {
    expect(core.state()!.run.pause?.stage).toBe('menu');
    expect(core.screen().id).toBe('pause');
  }
  function covered(check: () => void, interrupt?: () => void) {
    const before = shown.length;
    frame.submit(page, { ...surface, render(p) {
      interrupt?.();
      check();
      expect(p).toBe(page);
      const drawn = surface.render(p);
      expect(drawn).toBe(page);
      check();
      return drawn;
    } });
    expect(shown).toHaveLength(before + 1);
    expect(shown[before]).toBe(page);
    check();
  }
  covered(lost, () => core.setControllerLost(true));
  lost();
  covered(lost);
  expect(core.act('run.ctrl.lost_resume')).toBe('screen');
  expect(core.ui().controllerLost).toBe(false);
  expect(core.act('pause')).not.toBe('none');
  core.step();
  expect(core.state()!.run.pause).not.toBeNull();
  paused();
  covered(paused);
  expect(core.act('run.pause.resume')).toBe('input');
  core.step();
  expect(core.state()!.run.pause).toBeNull();
  // O3188: Resume re-arms the open decision. Wait on its own gate, not time.
  expect(core.state()!.run.gateTick).toBeLessThan(hand(core)!.inputFrom);
  until(core, () => {
    const run = core.state()!.run;
    const open = hand(core);
    return open?.handNo === handNo && open.op === op && open.banishAsk === null
      && run.end === null && run.pause === null && !run.frozen && !core.ui().controllerLost
      && core.ui().handMode === 'pick' && core.ui().handMoment?.name === 'rest'
      && run.gateTick >= open.inputFrom && composed(core).controls.some(c => c.id === 'card:0' && c.enabled);
  });
  expect(hand(core)!.cards).toEqual(cards);
  expect(core.state()!.charges).toEqual(charges);
  expect(close(core)).toEqual([]);
});

it('A window relaid at the same size cannot accept its earlier receipt', () => {
  const { core, page, frame, surface } = open();
  const oldLayout = core.layout();
  core.setWindow(windowOf('phoneSideways'));
  frame.submit(page, surface);
  until(core, () => core.layout() !== oldLayout && !core.state()!.run.frozen && core.ui().handMoment?.name === 'rest');
  frame.submit(page, surface);
  expect(close(core)).toEqual([]);
});

it('Reroll invalidates an unsubmitted deal even though the hand number is unchanged', () => {
  const { core, page, frame, surface } = open();
  const op = hand(core)!.op;
  expect(core.act('run.card.tool_reroll')).toBe('input');
  until(core, () => hand(core)!.op !== op && core.ui().handMoment?.name === 'rest'
    && core.state()!.run.gateTick >= hand(core)!.inputFrom);
  expect(hand(core)?.handNo).toBe(FIRST);
  frame.submit(page, surface);
  expect(close(core)).toEqual([]);
});

it('A choice cannot backfill a lesson missed before the first pick', () => {
  const { core, page, frame, surface } = open();
  expect(core.act('card:0')).toBe('input');
  core.step();
  expect(core.ui().handMoment?.name).toBe('choice');
  frame.submit(page, surface);
  presentHand(core);
  until(core, () => hand(core)?.handNo !== FIRST);
  expect(seen(core)).toEqual([]);
});

it('A word submitted before a redeal remains earned on that same numbered hand', () => {
  const { core } = open();
  presentHand(core);
  const op = hand(core)!.op;
  expect(core.act('run.card.tool_reroll')).toBe('input');
  until(core, () => hand(core)!.op !== op && core.ui().handMoment?.name === 'rest'
    && core.state()!.run.gateTick >= hand(core)!.inputFrom);
  expect(close(core)).toEqual([FIRST_CARD]);
});

it('Playback rejects both a retained picture and a fresh attempt to present', () => {
  const { core, page, frame, surface } = open();
  core.setPlayback(true);
  frame.submit(page, surface);
  expect(handPicture(core).frame).toBeNull();
  core.setPlayback(false);
  expect(close(core)).toEqual([]);
});
