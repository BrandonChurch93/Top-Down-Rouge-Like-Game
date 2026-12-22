// 037 §10 and game.ts:603-608: the offer at button DOWN, not the focus at lift.
// Exact rules B5, C4 and I5. The page's local routing is modeled below; the
// reader, latch, focus, hit targets, hand player, reducer and replay are real.
import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import { handPressKey } from '../../src/app/hand-baton';
import { momentData } from '../../src/app/hand-moment/data';
import { PAD, PAD_AXES, PAD_SOURCES, PadReader, padSource } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { TapWatch } from '../../src/app/inputs/tap';
import { LiftChoice } from '../../src/app/lift-choice';
import { xpNeed } from '../../src/sim/cards/xp';
import type { SimEvent } from '../../src/sim/contract/events';
import { ticksOf } from '../../src/sim/contract/ticks';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

const first = 'card:0';
const reroll = 'run.card.tool_reroll';
const a = padSource(PAD.a);

function ride() {
  const core = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  core.setTextSize(150);
  const events: SimEvent[] = [];
  core.onStep = (_, batch) => {
    for (const e of batch) {
      if (['xpGained', 'levelEarned', 'handOpened', 'toolUsed', 'handPicked', 'handSkipped'].includes(e.type))
        events.push(structuredClone(e));
    }
  };
  toHand(core);
  const hand = () => {
    const h = core.state()!.run.overlay;
    if (h?.kind !== 'hand') throw new Error('Expected the earned hand to stand');
    return h;
  };
  const moment = () => core.ui().handMoment;
  const tick = () => core.state()!.run.gateTick;
  for (let i = 0; i < handLimit() && moment()?.name !== 'rest'; i++) core.step();
  expect(moment()?.name).toBe('rest');
  expect(tick()).toBeGreaterThanOrEqual(hand().inputFrom);
  expect([core.layout().family, core.store.textSizePct()]).toEqual(['ipad', 150]);
  const original = structuredClone(hand());
  expect(original.cards).toHaveLength(3);
  expect(original.cards[0]!.item).not.toBeNull();
  expect(original.cost).toBe(xpNeed(original.level - 1));
  expect(original.cost).toBeGreaterThan(0);
  const earned = events.reduce((sum, e) => sum + (e.type === 'xpGained' ? e.amount : 0), 0);
  expect(earned).toBeGreaterThanOrEqual(original.cost);
  expect(events.filter(e => e.type === 'levelEarned')).toMatchObject([{ level: original.level }]);
  expect(events.filter(e => e.type === 'handOpened')).toMatchObject([{ handNo: original.handNo, cards: original.cards }]);
  const charges = structuredClone(core.state()!.charges);
  const after = { ...charges, banish: charges.banish - 1 };
  const words = () => core.replay()!.inputs.filter(i =>
    ['pick', 'skip', 'hold', 'reroll', 'banish', 'confirm', 'cancel'].includes(i.type))
    .map(i => 'position' in i ? [i.type, i.position] : [i.type]);
  const picks = () => events.filter(e => e.type === 'handPicked' || e.type === 'handSkipped');
  const tools = () => events.filter(e => e.type === 'toolUsed');
  const controls = () => composed(core).controls;
  const live = (id: string | null) => controls().find(c => c.id === id && c.enabled && !c.unseen);
  // At tablet 150 the open offer has two hit targets but only one place
  // in the hand (hand-detail.ts, handPane). Test both parts of that rule.
  const list = controls();
  const visible = list.filter(c => c.enabled && !c.unseen);
  const cards = visible.filter(c => c.id.startsWith('card:'));
  const rows = cards.filter(c => c.name !== 'card pane');
  const panes = cards.filter(c => c.name === 'card pane');
  const places = [first, 'card:1', 'card:2'];
  expect([...new Set(cards.map(c => c.id))]).toEqual(places);
  expect(rows.map(c => c.id)).toEqual(places);
  expect(panes).toHaveLength(1);
  const open = core.ui().handOpen;
  expect(open).toBe(0);
  expect(panes[0]!.id).toBe(rows[open!]!.id);
  for (const target of cards) {
    const { hit } = target;
    expect(Math.min(hit.width, hit.height, target.drawn.width, target.drawn.height)).toBeGreaterThan(0);
    const x = hit.x + hit.width / 2, y = hit.y + hit.height / 2;
    expect([...visible].reverse().find(c => x >= c.hit.x && y >= c.hit.y &&
      x < c.hit.x + c.hit.width && y < c.hit.y + c.hit.height)).toBe(target);
  }
  const focus = new Focus();
  const reader = new PadReader();
  const lifts = new LiftChoice();
  const taps = new TapWatch();
  const ring = () => focus.peek(core.screen(), controls());
  const screen = () => core.screen().id + '/' + core.screen().moment;
  // Proposed replacement for the page's handKey; the rest of its routing stays modeled.
  const key = () => handPressKey(core.screen(), core.state()?.run.overlay ?? null);
  const card = (c: { id: string; name: string }) => {
    core.handFocus(c);
    const fact = core.ui().handFocus;
    return fact != null && 'card' in fact;
  };
  core.setAttached({ controller: true });
  function pad(...down: number[]) {
    const buttons = Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) }));
    const read = reader.read({ connected: true, axes: Object.values(PAD_AXES).map(() => 0), buttons }, false, false, core.bindings());
    const lost = core.ui().controllerLost;
    if (read.active) core.setRideDevice('controller');
    if (read.intents.length && core.pressed()) {
      for (const [n, intent] of read.intents.entries()) {
        const id = intent.kind === 'confirm' ? ring() : intent.kind === 'quick' ? 'card:' + intent.position : null;
        const on = id === null ? undefined : live(id);
        const by = read.by[n];
        if (on && card(on) && by != null) lifts.press(padSource(by), on.id, key());
        else takeIntent(core, focus, controls(), intent);
        if (lost && !core.ui().controllerLost) break;
      }
    }
    for (const place of read.lifted) {
      const source = padSource(place);
      if (lost && !core.ui().controllerLost) { lifts.drop(source); continue; }
      if (!lifts.holds(source)) continue;
      const id = lifts.lift(source, key());
      if (id === null || !core.pressed()) continue;
      const on = live(id);
      if (!on || !card(on)) continue;
      lifts.clear();
      focus.press(core.screen(), on.id);
      core.act(on.id);
    }
    return read;
  }
  pad();
  function touch(id: string) {
    const pointer = 1;
    const { hit, drawn } = live(id)!;
    const point = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 4 };
    const at = ({ x, y }: typeof point) => controls().reverse().find(c => c.enabled && !c.unseen
      && x >= c.hit.x && y >= c.hit.y && x < c.hit.x + c.hit.width && y < c.hit.y + c.hit.height) ?? null;
    expect(core.pressed(point)).toBe(true);
    core.setRideDevice('touch');
    const under = at(point)!;
    expect(under.id).toBe(id);
    const held = core.handRest(under);
    expect(held).toBe(id === first);
    taps.begin({ pointer, id, screen: screen(), ...point, along: (point.x - drawn.x) / drawn.width });
    const tap = held ? releaseHand(core, taps, { pointer, id, enabled: under.enabled }, pointer, true, 0, at, point)
      : taps.lift(pointer);
    expect(tap?.screen).toBe(screen());
    if (!held) expect(core.pressed() && at(point)?.id === tap?.id).toBe(true);
    focus.press(core.screen(), tap!.id);
    core.act(tap!.id, tap!.along);
    core.step();
  }
  function press() {
    expect(ring()).toBe(first);
    expect(pad(PAD.a).by).toContain(PAD.a);
    expect(lifts.holds(a)).toBe(true);
    core.step();
    expect(moment()?.name).toBe('rest');
  }
  function banish(pending: boolean) {
    if (pending) press();
    const held = pending ? [PAD.a] : [];
    expect(pad(...held, PAD.y).intents).toContainEqual({ kind: 'banish' });
    core.step();
    pad(...held);
    expect(core.ui().handMode).toBe('banish');
    touch(first);
    expect(core.screen().id).toBe('banish_confirm');
    expect(hand().banishAsk).toBe(0);
    expect(core.state()!.charges).toEqual(charges);
    expect(tools()).toEqual([]);
    const confirmAt = tick();
    touch('run.card.banish_confirm');
    expect(hand().handNo).toBe(original.handNo);
    expect(hand().op).toBe(original.op + 1);
    expect(hand().cards[0]!.item).not.toBe(original.cards[0]!.item);
    expect(hand().cards[0]!.item).not.toBeNull();
    expect(hand().cards.slice(1)).toEqual(original.cards.slice(1));
    expect(hand().inputFrom).toBe(confirmAt + ticksOf(momentData().guardS));
    expect(moment()).toMatchObject({ name: 'swap', step: 0, before: original.cards });
    expect(tools()).toMatchObject([{ tool: 'banish', position: 0, handNo: original.handNo }]);
    expect(core.state()!.charges).toEqual(after);
    expect(words()).toEqual([['banish', 0], ['confirm']]);
    return structuredClone(hand());
  }
  const span = ticksOf(momentData().chainSwapS) + ticksOf(momentData().chainInputOpensS);
  function cross() {
    for (let i = 0; i < span; i++) {
      expect(moment()?.name).toBe(i < ticksOf(momentData().chainSwapS) ? 'swap' : 'settle');
      expect(pad(PAD.a).intents).toEqual([]);
      core.step();
    }
    expect(moment()?.name).toBe('rest');
    expect(tick()).toBeGreaterThanOrEqual(hand().inputFrom);
    expect(pad(PAD.a).intents).toEqual([]);
    expect(picks()).toEqual([]);
  }
  function lift() {
    expect(pad().lifted).toContain(PAD.a);
    core.step();
    const result = moment()?.name;
    for (let i = 0; i < ticksOf(momentData().choiceS); i++) core.step();
    return result;
  }
  function loss() {
    reader.forget();
    core.setAttached({ controller: false });
    for (const source of PAD_SOURCES) lifts.drop(source);
    core.setControllerLost(true);
    if (core.ui().controllerLost) { lifts.clear(); taps.drop(); }
    expect(core.screen().id).toBe('controller_lost');
    core.setAttached({ controller: true });
  }
  return { core, hand, moment, tick, original, after, words, picks, tools, live, ring, lifts, pad, press, banish, cross, lift, loss };
}

it('A held from the swap cannot choose but a fresh press chooses its own offer after focus walks to Reroll', () => {
  const r = ride();
  const refill = r.banish(false);
  expect(r.tick()).toBeLessThan(refill.inputFrom);
  expect(r.pad(PAD.a).by).toContain(PAD.a);
  expect(r.lifts.holds(a)).toBe(false);
  r.cross();
  expect(r.pad().lifted).toContain(PAD.a);
  expect(r.hand()).toEqual(refill);
  r.press();
  for (let i = 0; i < composed(r.core).controls.length && r.ring() !== reroll; i++) {
    r.pad(PAD.a, PAD.down);
    r.core.handFocus(r.live(r.ring()) ?? null);
    r.core.step();
    r.pad(PAD.a);
  }
  expect(r.ring()).toBe(reroll);
  expect(r.core.ui().handFocus).toHaveProperty('tool');
  expect(r.lifts.holds(a)).toBe(true);
  expect(r.words()).toEqual([['banish', 0], ['confirm']]);
  expect(r.lift()).toBe('choice');
  expect(r.picks()).toMatchObject([{ type: 'handPicked', position: 0, handNo: refill.handNo, card: refill.cards[0] }]);
  expect(r.words()).toEqual([['banish', 0], ['confirm'], ['pick', 0]]);
  expect(r.tools()).toHaveLength(1);
  expect(r.core.state()!.charges).toEqual(r.after);
});

it('A pressed on the removed offer cannot buy its replacement when lifted after the Banish gate', () => {
  const r = ride();
  const refill = r.banish(true);
  r.cross();
  const phase = r.lift();
  const evidence = JSON.stringify({ old: r.original.cards[0], replacement: refill.cards[0], phase, inputs: r.words(), picks: r.picks() });
  expect(r.picks(), evidence).toEqual([]);
  expect(phase).toBe('rest');
  expect(r.words()).toEqual([['banish', 0], ['confirm']]);
  expect(r.hand()).toEqual(refill);
  expect(r.core.state()!.charges).toEqual(r.after);
});

it('Losing the controller drops a pending choice and consumes the fresh resume press after reconnect', () => {
  const r = ride();
  r.press();
  r.loss();
  expect(r.lifts.holds(a)).toBe(false);
  expect(r.pad(PAD.a).intents).toEqual([]);
  r.pad();
  expect(r.core.ui().controllerLost).toBe(true);
  expect(r.pad(PAD.a).by).toContain(PAD.a);
  expect(r.core.ui().controllerLost).toBe(false);
  expect(r.lift()).toBe('rest');
  expect(r.words()).toEqual([]);
  expect(r.picks()).toEqual([]);
  expect(r.hand().cards).toEqual(r.original.cards);
});

it('A held through a controller Reroll cannot take the new deal until another press and lift', () => {
  const r = ride();
  const charges = structuredClone(r.core.state()!.charges);
  const spent = { ...charges, reroll: charges.reroll - 1 };
  r.press();
  const at = r.tick();
  expect(r.pad(PAD.a, PAD.x).intents).toContainEqual({ kind: 'reroll' });
  r.core.step();
  const deal = structuredClone(r.hand());
  expect(deal.handNo).toBe(r.original.handNo);
  expect(deal.op).toBe(r.original.op + 1);
  expect(deal.inputFrom).toBe(at + ticksOf(momentData().guardS));
  expect(deal.cards[0]!.item).not.toBe(r.original.cards[0]!.item);
  expect(deal.cards[0]!.item).not.toBeNull();
  expect(r.moment()).toMatchObject({ name: 'swap', step: 0, before: r.original.cards });
  expect(r.core.state()!.charges).toEqual(spent);
  r.cross();
  expect(r.lifts.holds(a)).toBe(true);
  expect(r.lift()).toBe('rest');
  expect(r.picks()).toEqual([]);
  expect(r.words()).toEqual([['reroll']]);
  expect(r.hand()).toEqual(deal);
  r.press();
  expect(r.lift()).toBe('choice');
  expect(r.picks()).toMatchObject([{ type: 'handPicked', position: 0, handNo: deal.handNo, card: deal.cards[0] }]);
  expect(r.words()).toEqual([['reroll'], ['pick', 0]]);
  expect(r.tools()).toMatchObject([{ tool: 'reroll', handNo: deal.handNo, position: null }]);
  expect(r.core.state()!.charges).toEqual(spent);
});
