// 037:4,5,10. The actual rest and the generated reader, not a second clock.
// The carried page still supplies the live controls. Only the demand layer
// of the generated file is under test; no sample face or price is playable.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { TapWatch } from '../../src/app/inputs/tap';
import { TouchStick } from '../../src/app/inputs/touch';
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
  // The actual page boundary must withdraw this contact before either tap effect.
  land(1);
  expect(releaseHand(c, watch, { pointer: 1, ...button }, 1, false, seconds / 2, () => button, null)).toBeNull();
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

function contact(c: Core, id: string) {
  const button = control(c, id);
  const { hit, enabled } = button;
  const held = { pointer: 1, id, enabled };
  const screen = c.screen();
  const tap = { pointer: held.pointer, id, x: hit.x + hit.width / 2, y: hit.y + hit.height / 2,
    screen: screen.id + '/' + screen.moment, along: undefined };
  const watch = new TapWatch();
  expect(c.handRest(button)).toBe(true);
  watch.begin(tap);
  const lift = (up = true, elapsed = seconds / 2, pointer = held.pointer) =>
    releaseHand(c, watch, held, pointer, up, elapsed, p => {
      const hits = composed(c).controls.filter(b => !b.unseen && p.x >= b.hit.x && p.x < b.hit.x + b.hit.width
        && p.y >= b.hit.y && p.y < b.hit.y + b.hit.height).reverse();
      return hits.find(b => b.enabled) ?? hits[0] ?? null;
    }, up ? tap : null);
  return { held, tap, watch, lift };
}

it('Only the held finger can release the enabled control, and only once', () => {
  const c = makeCore('phoneSideways');
  toHand(c);
  const press = contact(c, 'run.card.tool_hold');
  expect(press.lift(false, seconds / 2, 2)).toBeNull();
  expect(press.lift(true, seconds / 2, 2)).toBeNull();
  expect(press.watch.waits(1)).toBe(true);
  const live = press.lift();
  expect(live).toEqual(press.tap);
  expect(c.act(live!.id, live!.along)).toBe('screen');
  expect(press.lift()).toBeNull();
  expect(c.ui().handMode).toBe('hold');
  const before = kept(c);
  const card = contact(c, 'card:0');
  expect(releaseHand(c, card.watch, card.held, 1, true, seconds, () => {
    throw new Error('A read must not even try to press');
  }, card.tap)).toBeNull();
  expect(kept(c)).toEqual(before);
});

it('A slide leaves the read until lift but cannot spend a tap or cover focus afterwards', () => {
  const c = makeCore('phoneSideways');
  toHand(c);
  c.handFocus(control(c, 'card:0'));
  const before = kept(c);
  const { watch, tap, lift } = contact(c, 'card:1');
  const stick = new TouchStick(c.window().width);
  stick.fit(c.layout().scale * c.window().deviceScale);
  expect(watch.stays(1, tap.x + stick.reach(), tap.y, (x, y) => stick.rests(x, y))).toBe(false);
  c.handRested(seconds);
  expect(demand(c)).toEqual(owed(c, 1));
  expect(lift()).toBeNull();
  expect(demand(c)).toEqual(owed(c, 0));
  expect(kept(c)).toEqual(before);
});

it('Only valid dim taps toggle the reason and no dim lift dispatches', () => {
  const c = makeCore('phoneSideways');
  toHand(c);
  expect(c.act(reroll)).not.toBe('none');
  c.step();
  settle(c);
  const before = kept(c);
  for (const problem of ['cancel', 'lost', 'screen', 'missing', 'replaced', 'long']) {
    const { held, tap, watch, lift } = contact(c, reroll);
    expect(held.enabled).toBe(false);
    if (problem === 'lost') watch.drop();
    if (problem === 'screen') watch.begin({ ...tap, screen: 'pause/pause' });
    if (problem === 'missing' || problem === 'replaced') {
      expect(releaseHand(c, watch, held, 1, true, seconds / 2,
        () => problem === 'missing' ? null : control(c, 'card:0'), tap)).toBeNull();
    } else expect(lift(problem !== 'cancel', problem === 'long' ? seconds : seconds / 2)).toBeNull();
    expect(c.handLift()).toBe('none');
    expect(demand(c)).toEqual([]);
  }
  expect(contact(c, reroll).lift()).toBeNull();
  expect(demand(c)).toEqual(toolWords());
  expect(contact(c, reroll).lift()).toBeNull();
  expect(demand(c)).toEqual([]);
  expect(kept(c)).toEqual(before);
});

it('A changed pick mode, cleared input or unsupported landing retires the old card', () => {
  const c = makeCore('phoneSideways');
  toHand(c);
  const first = contact(c, 'card:0');
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(first.lift()).toBeNull();
  expect(c.ui().handMode).toBe('banish');
  const before = kept(c);
  const second = contact(c, 'card:0');
  c.handRested(seconds);
  expect(c.ui().handDetail).toEqual({ card: 0 });
  c.handCancel();
  expect(c.ui().handDetail ?? null).toBeNull();
  expect(second.lift()).toBeNull();
  const third = contact(c, 'card:0');
  expect(c.handRest({ id: 'pause', name: 'pause' })).toBe(false);
  expect(third.lift()).toBeNull();
  expect(kept(c)).toEqual(before);
});

it('A cancelled closed choice cannot turn a later bare pick into a finger opening it', () => {
  const c = makeCore('phoneUpright');
  c.setTextSize(150);
  toHand(c);
  expect(c.ui().handOpen).toBe(0);
  const closed = contact(c, 'card:1');
  expect(closed.lift(false)).toBeNull();
  expect(c.ui().handOpen).toBe(0);
  expect(c.act(closed.tap.id)).toBe('input');
  c.step();
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toMatchObject([{ position: 1 }]);
});

it('A new deal at the same screen and card position cannot inherit a pending tap', () => {
  const c = makeCore('phoneSideways');
  toHand(c);
  const prior = hand(c).op;
  const press = contact(c, 'card:0');
  expect(c.act(reroll)).toBe('input');
  c.step();
  settle(c);
  expect(hand(c).op).not.toBe(prior);
  const screen = c.screen();
  expect(screen.id + '/' + screen.moment).toBe(press.tap.screen);
  expect(control(c, press.tap.id).enabled).toBe(true);
  const before = kept(c);
  expect(press.lift()).toBeNull();
  expect(kept(c)).toEqual(before);
});

it('The final pixel must stay on its card or tool even within the tap dead zone', () => {
  const c = makeCore('phoneSideways');
  c.setRideDevice('touch');
  toHand(c);
  expect(c.act(reroll)).toBe('input');
  c.step();
  settle(c);
  const before = kept(c);
  const stick = new TouchStick(c.window().width, name => c.store.setting(name));
  stick.fit(c.layout().scale * c.window().deviceScale);
  const hold = 'run.card.tool_hold';
  type Point = { x: number; y: number };
  type Hit = { id: string; enabled: boolean };
  // Full contract: a landing and its release are two points even without a single pointermove.
  const finish: (core: Core, watch: TapWatch, held: Hit & { pointer: number }, pointer: number, up: boolean,
    elapsed: number, hitAt: (p: Point) => Hit | null, end: Point) => { id: string } | null = releaseHand;
  const edge = (id: string, outside: boolean) => {
    const { controls } = composed(c);
    // controlAt: later visible controls first, enabled first, then the dim fallback.
    const hitAt = (p: Point) => {
      const under = controls.filter(b => !b.unseen && b.hit.x <= p.x && p.x < b.hit.x + b.hit.width
        && b.hit.y <= p.y && p.y < b.hit.y + b.hit.height).reverse();
      return under.find(b => b.enabled) ?? under[0] ?? null;
    };
    const { hit } = controls.find(b => b.id === id)!;
    const endX = hit.x + hit.width;
    const down = { x: endX - 1, y: hit.y + hit.height / 2 };
    const end = { x: outside ? endX : endX - 0.5, y: down.y };
    const button = hitAt(down)!;
    expect([button.id, button.enabled]).toEqual([id, id !== reroll]);
    expect(hitAt(end)?.id === id).toBe(!outside);
    const screen = c.screen();
    const watch = new TapWatch();
    const pointer = 1;
    expect(c.handRest(button)).toBe(true);
    watch.begin({ pointer, id, ...down, screen: screen.id + '/' + screen.moment, along: undefined });
    // Even the outside sample survives the page's dead-zone check at pointerup.
    expect(watch.stays(pointer, end.x, end.y, (x, y) => stick.rests(x, y))).toBe(true);
    const sent = finish(c, watch, { pointer, id, enabled: button.enabled }, pointer, true, seconds / 2, hitAt, end);
    expect(watch.waits(pointer)).toBe(false);
    expect(c.handLift()).toBe('none');
    return [sent?.id ?? null, demand(c)];
  };
  const ids = ['card:0', hold, reroll];
  expect(ids.map(id => edge(id, false))).toEqual([['card:0', []], [hold, []], [null, toolWords()]]);
  const exits = ids.map(id => edge(id, true));
  expect(kept(c)).toEqual(before);
  expect(exits, 'outside releases must leave no dispatch or tooltip').toEqual([[null, []], [null, []], [null, []]]);
});
