// 037:7,9–14; 044; 057:5. The real page core supplies the deal, the clock
// and both drawers' shares. Only the HUD and title are on trial here: the
// generated sample's card pictures are NOT evidence of a live hand route.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { partsData, restData } from '../../src/app/hand-moment/data';
import { handShowFrame } from '../../src/app/hand-show';
import { views } from '../../src/data/views';
import { xpNeed } from '../../src/sim/cards/xp';
import { ticksOf } from '../../src/sim/contract/ticks';
import { clockText } from '../../src/ui/bind';
import { bindGeneratedFlight, type FlightStart } from '../../src/ui/binders/g2/hand-flight';
import { handCards, laysNew } from '../../src/ui/binders/hand-parts';
import { composedPicture, supplyOf } from '../../src/ui/item-art';
import { compose } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const file: LayoutFile = JSON.parse(readFileSync('src/ui/laid/level_up/hand_standard_sideways_phone.json', 'utf8'));
const original = structuredClone(file);
beforeAll(async () => { await widths(); });

function hand(c: Core) {
  const overlay = c.state()!.run.overlay;
  if (overlay?.kind !== 'hand') throw new Error('Expected the dealt hand');
  return overlay;
}

function open(calm = false) {
  const c = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
  c.setReduceMotion(calm ? 'on' : 'off');
  c.act('menu.title.ride');
  stepTo(c, 'level_up');
  expect(hand(c).handNo).toBe(1);
  expect(hand(c).cards.some(card => card.item !== null)).toBe(true);
  expect(c.options().reduceMotion).toBe(calm);
  expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: 0 });
  return c;
}

const picks = (c: Core) => c.replay()!.inputs.filter(input => input.type === 'pick');
const time = (c: Core) => [c.state()!.clock.tick, c.state()!.clock.wave];

function until(c: Core, done: () => boolean) {
  for (let i = 0; i < handLimit() && !done(); i++) expect(c.step()).toBe(true);
  expect(done()).toBe(true);
}

function ready(c: Core) {
  until(c, () => c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c).inputFrom);
}

function resume(c: Core) {
  expect(c.screen().id).toBe('pause');
  const gate = c.state()!.run.gateTick;
  const old = time(c);
  expect(c.act('run.pause.resume')).not.toBe('none');
  expect(c.step()).toBe(true);
  expect(time(c)).toEqual(old);
  expect(c.state()!.run.pause).toBeNull();
  expect(hand(c).inputFrom).toBe(gate + ticksOf(c.options().cardInputDelayS));
  expect(c.state()!.run.gateTick).toBeLessThan(hand(c).inputFrom);
}

// Only art is at issue for flight admission, not the sample copy or fit.
function laid(cards: Readonly<FlightStart['hand']['cards']>) {
  const elements = structuredClone(file.elements);
  const rows = handCards(elements);
  expect(rows).toHaveLength(cards.length);
  rows.forEach((row, i) => {
    const card = cards[i]!;
    const id = card.kind === 'heal' || card.kind === 'gold' ? supplyOf(card.kind) : card.item;
    if (!id) throw new Error('Missing deal picture');
    row.children!.find(el => el.name.endsWith(' art'))!.picture = composedPicture(id);
  });
  return elements;
}

function capture(c: Core): FlightStart {
  const deal = structuredClone(hand(c));
  return { hand: deal, rows: handCards(laid(deal.cards)), seed: c.state()!.meta.seed, scale: file.text_scale };
}

// Rebind from pristine elements on every picture. Do not apply handParts a
// third time or count any hidden page as a visible picture.
function picture(c: Core, start?: FlightStart) {
  const state = c.state()!, ui = c.ui(), moment = ui.handMoment!;
  const flashing = c.flashing(), steady = flashing !== views.hitFlashMostPerS.order[0];
  expect(c.layout().family).toBe(file.shape);
  expect(c.screen()).toMatchObject({ id: 'level_up', moment: 'hand_standard' });
  const facts = { state, moment, chain: ui.handChain, start };
  const before = structuredClone(facts);
  const elements = laid(moment.before && !laysNew(moment.parts) ? moment.before : hand(c).cards);
  const hud = structuredClone(elements);
  const result = bindGeneratedFlight({ elements, file, state, ui, flashing, layout: c.layout(), ...(start ? { start } : {}) });
  expect(result.ok).toBe(true);
  if (!result.ok) throw new Error(result.reason);
  const page = compose({ ...file, elements: result.elements }, c.layout(), {
    overScene: true, deviceScale: c.window().deviceScale, words, nameOf,
  });
  const paint = handShowFrame({ composed: page, state, moment, window: c.layout(), flashing, reduceMotion: c.options().reduceMotion });
  expect(paint?.moment.parts).toEqual(moment.parts);
  expect(isDeepStrictEqual(before, facts)).toBe(true);
  expect(isDeepStrictEqual(file, original)).toBe(true);
  expect(isDeepStrictEqual(elements, hud)).toBe(true);
  expect(result.elements.find(el => el.dim === 'play')?.light).toBe(moment.parts.field);
  const pulse = moment.parts.xpPulse;
  const gold = page.items.filter(i => i.kind !== 'text' && i.piece?.part === 'bar.fill.gold' && i.well?.piece.part === 'bar.xp.track' && i.alpha > 0);
  const light = pulse === null ? 0 : steady ? 1 : Math.sin(Math.PI * pulse);
  expect(gold).toHaveLength(light > 0 ? 1 : 0);
  if (light > 0) expect(gold[0]!.alpha).toBeCloseTo(light);
  const text = (value: string) => page.items.filter(i => i.kind === 'text' && i.text === value && i.alpha > 0).map(i => i.alpha);
  const clock = text(words('run.hud.clock', { clock: clockText(state.clock.wave) }));
  const title = text(words('run.card.title'));
  if (moment.name === 'rest') {
    expect(clock).toEqual([]);
    expect(title).toEqual([1]);
  }
  return { clock, title, paint, pulse, gold: gold.length };
}

it('pausing during the entrance preserves one complete XP pulse and renews the input guard', () => {
  const c = open();
  const field = time(c), deal = structuredClone(hand(c).cards);
  const span = ticksOf(partsData().xpPulseS);
  const active: number[] = [];
  for (let step = 0; step < c.ui().handMoment!.steps! && step < handLimit(); step++) {
    expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step });
    const frame = picture(c);
    if (frame.pulse !== null) active.push(step);
    if (step === Math.floor(span / 2)) {
      expect(frame.gold).toBe(1);
      c.act('pause');
      c.step();
      const held = structuredClone(c.ui().handMoment);
      for (let i = 0; i < span; i++) {
        c.step();
        expect(c.ui().handMoment).toEqual(held);
        expect(time(c)).toEqual(field);
      }
      resume(c);
      expect(c.ui().handMoment).toEqual(held);
    } else expect(c.step()).toBe(true);
  }
  expect(active).toEqual(Array.from({ length: span }, (_, i) => i));
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(picture(c).gold).toBe(0);
  expect(hand(c).cards).toEqual(deal);
  expect(time(c)).toEqual(field);
  expect(picks(c)).toHaveLength(0);
});

it('focus loss releases a held finger and a turn cancels the old layout choice without losing the deal', () => {
  const c = open();
  ready(c);
  const field = time(c), deal = structuredClone(hand(c).cards);
  const card = composed(c).controls.find(i => i.id === 'card:0')!;
  expect(c.handRest({ id: card.id, name: card.name })).toBe(true);
  c.handRested(restData().longPressS);
  expect(c.ui().handDetail).toEqual({ card: 0 });
  c.focusLost();
  c.step();
  expect(c.handLift()).toBe('none');
  expect(c.ui().handDetail).toBeNull();
  resume(c);
  expect(c.handRest({ id: card.id, name: card.name })).toBe(false);
  ready(c);
  expect(c.act(card.id)).toBe('input');
  c.step();
  expect(c.ui().handMoment).toMatchObject({ name: 'choice', chosen: 0, before: deal });
  c.setWindow(windowOf('phoneUpright'));
  until(c, () => c.screen().id === 'pause');
  expect(c.layout().family).not.toBe(file.shape);
  expect(c.ui().handMoment).toMatchObject({ name: 'rest', chosen: null, before: null });
  c.setWindow(windowOf('phoneSideways'));
  until(c, () => c.layout().family === file.shape);
  resume(c);
  ready(c);
  expect(picture(c).gold).toBe(0);
  expect(hand(c).cards).toEqual(deal);
  expect(time(c)).toEqual(field);
  expect(picks(c)).toHaveLength(0);
});

it('a controller stop retains one pick until hiding the page ends its animation behind Pause', () => {
  const c = open();
  ready(c);
  const field = time(c), deal = structuredClone(hand(c).cards);
  const start = capture(c);
  c.act('card:0');
  c.step();
  const choice = structuredClone(c.ui().handMoment!);
  expect(choice).toMatchObject({ name: 'choice', chosen: 0, before: deal });
  expect(picture(c, start).gold).toBe(0);
  c.setControllerLost(true);
  for (let step = 0; step < choice.steps!; step++) expect(c.step()).toBe(false);
  expect(c.ui().handMoment).toEqual(choice);
  expect(picks(c)).toHaveLength(0);
  expect(c.act('run.ctrl.lost_resume')).not.toBe('none');
  expect(c.steerWaits()).toBe(true);
  c.steer(0, 0);
  expect(c.steerWaits()).toBe(false);
  c.step();
  expect(c.ui().handMoment!.step).toBe(choice.step! + 1);
  expect(picture(c, start).pulse).toBeNull();
  c.away();
  expect(c.screen().id).toBe('pause');
  expect(c.state()!.run.overlay).toBeNull();
  expect(c.ui().handMoment).toBeNull();
  expect(c.ui().handChain).toBeNull();
  expect(picks(c)).toHaveLength(1);
  expect(time(c)).toEqual(field);
  expect(handShowFrame({ composed: composed(c), state: c.state(), moment: c.ui().handMoment, window: c.layout(),
    flashing: c.flashing(), reduceMotion: c.options().reduceMotion })).toBeNull();
  c.act('run.pause.resume');
  c.step();
  expect(c.state()!.run.pause).toBeNull();
  expect(time(c)[0]).toBeGreaterThan(field[0]!);
  expect(picks(c)).toHaveLength(1);
});

it('a calm reroll and queued choice keep the dim and never restart the XP highlight', () => {
  const c = open(true);
  const field = time(c);
  expect(picture(c).gold).toBe(1);
  expect(c.ui().handMoment!.parts).toMatchObject({ ring: null, sparks: null, flight: null });
  ready(c);
  const before = structuredClone(hand(c).cards);
  const charges = c.state()!.charges.reroll;
  expect(c.act('run.card.tool_reroll')).toBe('input');
  c.step();
  expect(c.state()!.charges.reroll).toBe(charges - 1);
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', before, by: 'reroll', chosen: null });
  expect(picture(c).gold).toBe(0);
  ready(c);
  const dealt = structuredClone(hand(c).cards);
  // Only the extra debt is arranged, as in hand-title-stage. The actual
  // rules take this pick and deal the next hand; no frame is manufactured.
  const xp = c.state()!.xp;
  const cost = xpNeed(xp.level);
  xp.level++;
  xp.handQueue.push({ level: xp.level, cost });
  const start = capture(c);
  c.act('card:0');
  c.step();
  expect(hand(c)).toMatchObject({ handNo: 2, cost });
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', before: dealt, chosen: 0, by: 'pick' });
  const dim = c.ui().handMoment!.parts.field;
  for (let i = 0; i < handLimit() && c.ui().handMoment!.name !== 'rest'; i++) {
    const frame = picture(c, start);
    expect(frame.title).toEqual([1]);
    expect(frame.gold).toBe(0);
    expect(frame.paint?.reduceMotion).toBe(true);
    expect(frame.paint?.moment.parts).toMatchObject({ field: dim, flight: null, xpPulse: null });
    c.step();
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(picture(c).gold).toBe(0);
  expect(time(c)).toEqual(field);
  expect(picks(c)).toHaveLength(1);
});

it('resumed entrance draws the clock at the surviving schedule share', () => {
  const c = open();
  const field = time(c);
  const deal = structuredClone(hand(c).cards);
  c.act('pause');
  c.step();
  const held = structuredClone(c.ui().handMoment!);
  expect(held.stage.centre).toBeGreaterThan(0);
  expect(held.stage.centre).toBeLessThan(1);
  c.step();
  resume(c);
  expect(c.ui().handMoment).toEqual(held);
  expect(time(c)).toEqual(field);
  const frame = picture(c);
  expect(frame.title).toEqual([]);
  expect(frame.clock).toEqual([held.stage.centre]);
  expect(hand(c).cards).toEqual(deal);
  expect(picks(c)).toHaveLength(0);
  expect(held.chosen).toBeNull();
  expect(held.before).toBeNull();
  const missing = laid(deal);
  const row = handCards(missing)[0]!;
  row.children = row.children!.filter(el => !el.name.endsWith(' art'));
  expect(bindGeneratedFlight({ elements: missing, file, state: c.state()!, ui: c.ui(),
    layout: c.layout(), flashing: c.flashing() }).ok).toBe(false);
  expect(picture(c).clock).toEqual(frame.clock);
});
