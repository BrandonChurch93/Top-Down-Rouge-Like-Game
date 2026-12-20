// 037:4,5,10. The actual rest and the generated reader, not a second clock.
// The carried page still supplies the live controls. Only the demand layer
// of the generated file is under test; no sample face or price is playable.
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { cardTold, toolTold } from '../../src/sim/cards/told';
import { factsOf } from '../../src/sim/weapons/recipes';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';
import { handParts } from '../../src/ui/binders/hand-parts';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import type { LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, makeCore, SEED, stepTo, toHand, windowOf } from '../app/helpers';

const seconds = settingNumber('level_up_long_press_s');
const reroll = 'run.card.tool_reroll';
const toolWords = () => [words('run.card.help_reroll'), words('run.card.tool_dim_used')];
beforeAll(async () => { await widths(); });

function hand(c: Core) {
  const h = c.state()!.run.overlay;
  if (h?.kind !== 'hand') throw new Error('A dealt hand is required');
  return h;
}

function settle(c: Core) {
  for (let n = 0; n < handLimit(); n++) {
    const frame = c.ui().handMoment;
    if ((!frame || frame.name === 'rest') && c.state()!.run.gateTick >= hand(c).inputFrom) return;
    c.step();
  }
  throw new Error('The hand did not accept input');
}

const control = (c: Core, id: string) => composed(c).controls.find(button => button.id === id)!;
const kept = (c: Core) => structuredClone({
  hand: hand(c), charges: c.state()!.charges, held: c.state()!.xp.held, mode: c.ui().handMode,
  build: c.state()!.build, inputs: c.replay()!.inputs,
});

function demand(c: Core) {
  const state = c.state()!, ui = c.ui(), screen = c.screen();
  expect([screen.id, c.layout().family, c.store.textSizePct()]).toEqual(['level_up', 'sideways_phone', 100]);
  const file: LayoutFile = JSON.parse(readFileSync('src/ui/laid/level_up/' + screen.moment + '_sideways_phone.json', 'utf8'));
  const before = structuredClone({ file, state });
  const facts = JSON.stringify(ui);
  const elements = structuredClone(file.elements);
  bindGeneratedLesson(elements, file, state, ui);
  const frame = ui.handMoment;
  const on = handParts(elements, frame?.parts, false, frame);
  const n = on.length;
  const result = bindGeneratedRead(on, file, state, ui);
  expect({ file, state }).toEqual(before);
  expect(JSON.stringify(ui)).toBe(facts);
  const lines = on.slice(n).flatMap(el => el.children ?? [el]).map(saidBy);
  expect(result).toBe(lines.length ? 'shown' : 'idle');
  return lines;
}

function owed(c: Core, index: number) {
  const state = c.state()!;
  const card = hand(c).cards[index]!;
  const { kind, item, rank, isNew } = card;
  if (!item) throw new Error('Expected an item from the opening deal');
  const lines = [nameOf(item), isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: rank - 1, to: rank })];
  if (kind === 'weapon') lines.push(words('card.element.' + factsOf(item)!.element.toLowerCase()));
  for (const line of bodyLines(kind, item, rank, state.meta.level.land)) lines.push(words(line.key, line.vars));
  const { mount } = cardTold(state, card);
  if (mount) lines.push(words('card.mutation.stage', { n: mount.stage }),
    words('card.mutation.' + mount.id + '.name'), words('card.mutation.' + mount.id + '.line'));
  const partner = partnerLine(kind, item);
  if (partner) lines.push(words(partner.key, partner.vars));
  return lines;
}

it('Cancelling a spent reroll leaves the next tap free to show its reason', () => {
  const c = makeCore('phoneSideways');
  c.setRideDevice('touch');
  toHand(c);
  expect(c.act(reroll)).not.toBe('none');
  c.step();
  settle(c);
  const button = control(c, reroll);
  expect(button.enabled).toBe(false);
  expect(toolTold(c.state()!, hand(c)).reroll).toBe('used');
  const before = kept(c);
  expect(demand(c)).toEqual([]);
  const watch = new TapWatch();
  const land = (pointer: number) => {
    const { id, moment } = c.screen(), hit = button.hit;
    expect(c.handRest(button)).toBe(true);
    watch.begin({ pointer, id: button.id, screen: id + '/' + moment,
      x: hit.x + hit.width / 2, y: hit.y + hit.height / 2, along: undefined });
    expect(watch.waits(pointer)).toBe(true);
  };
  // game.ts pointercancel sends the elapsed time to handLift first, then
  // drops the page tap. Neither this nor a disabled control dispatches act.
  land(1);
  c.handLift(seconds / 2);
  watch.drop();
  expect(watch.waits(1)).toBe(false);
  const cancelled = demand(c);
  land(2);
  expect(c.handLift(seconds / 2)).toBe('tap');
  expect(watch.lift(2)?.id).toBe(reroll);
  watch.drop();
  const nextTap = demand(c);
  expect(kept(c)).toEqual(before);
  expect({ cancelled, nextTap }, 'a cancelled contact cannot toggle the tooltip').toEqual({
    cancelled: [], nextTap: toolWords(),
  });
});

it('Page time opens each dealt offer over focus and lift restores only the focus', () => {
  const c = makeCore('phoneSideways');
  toHand(c);
  const before = kept(c);
  const focus = new Focus();
  const controls = composed(c).controls;
  focus.on(c.screen(), controls);
  const id = focus.peek(c.screen(), controls)!;
  expect(id).toMatch(/^card:/);
  c.handFocus(control(c, id));
  const focused = owed(c, Number(id.slice('card:'.length)));
  expect(demand(c)).toEqual(focused);
  for (const i of hand(c).cards.keys()) {
    expect(c.handRest(control(c, 'card:' + i))).toBe(true);
    c.handRested(seconds / 2);
    expect(c.ui().handDetail ?? null).toBeNull();
    c.handRested(seconds);
    expect(c.ui().handDetail).toEqual({ card: i });
    expect(demand(c)).toEqual(owed(c, i));
    expect(c.handLift(seconds)).toBe('read');
    expect(demand(c)).toEqual(focused);
  }
  c.handFocus(null);
  expect(demand(c)).toEqual([]);
  expect(kept(c)).toEqual(before);
});

it('A long release without a picture never chooses a Hold or Banish target', () => {
  const c = makeCore('phoneSideways');
  toHand(c);
  for (const mode of ['hold', 'banish']) {
    const tool = control(c, 'run.card.tool_' + mode);
    expect(c.act(tool.id)).toBe('screen');
    expect(c.ui().handMode).toBe(mode);
    const before = kept(c);
    const card = control(c, 'card:0');
    expect(c.handRest(card)).toBe(true);
    expect(c.handLift(seconds)).toBe('read');
    expect(demand(c)).toEqual([]);
    expect(kept(c)).toEqual(before);
    expect(c.act(tool.id)).toBe('screen');
  }
});

it('A counted redraw and a turn retire the old contact before another release', () => {
  const c = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
  c.act('menu.title.ride');
  stepTo(c, 'level_up');
  settle(c);
  const prior = hand(c).op;
  expect(c.handRest(control(c, 'card:0'))).toBe(true);
  c.handRested(seconds);
  expect(demand(c)).toEqual(owed(c, 0));
  expect(c.act(reroll)).not.toBe('none');
  c.step();
  settle(c);
  expect(hand(c).op).not.toBe(prior);
  expect(c.handLift(seconds)).toBe('none');
  expect(demand(c)).toEqual([]);
  expect(c.handRest(control(c, 'card:0'))).toBe(true);
  c.handRested(seconds);
  expect(c.ui().handDetail).toEqual({ card: 0 });
  c.setWindow(windowOf('phoneUpright'));
  for (let n = 0; n < handLimit() && c.screen().id !== 'pause'; n++) c.step();
  expect(c.screen().id).toBe('pause');
  expect(c.ui().handDetail ?? null).toBeNull();
  expect(c.handLift(seconds)).toBe('none');
  expect(c.replay()!.inputs.filter(input => input.type === 'pick')).toEqual([]);
});
