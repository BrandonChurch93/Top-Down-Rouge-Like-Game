// 037:5. The first hand is earned. The next two levels are queued as in
// tests/app/next-hand: the curve supplies the costs, the core deals and pays.
// No claim that the test rode the field long enough to earn those levels.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { handLimit, makeCore, stepTo, toHand } from '../app/helpers';
import { oweHand } from '../app/next-hand';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import type { HandToolInput } from '../../src/ui/binders/g2/hand-quote';
import { GAMEPAD_PROMPTS, heldIn, ownButtons, padCap, padPlace, promptsFamily } from '../../src/app/inputs/gamepad';
import { bound, capCode, ownKeys } from '../../src/app/inputs/keyboard';
import { settingRow } from '../../src/ui/settings-rows';
import type { Bindings, Keys } from '../../src/ui/binders/remap_keys';
import { withFallbacks } from '../../src/sim/cards/hand';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { xpNeed } from '../../src/sim/cards/xp';
import { settingNumber } from '../../src/data/index';
import type { State } from '../../src/sim/contract/types';
import { createCore } from '../../src/app/core';
import { SEED, windowOf } from '../app/helpers';
import type { LayoutFile } from '../../src/ui/layouts';
import type { RunUiFacts } from '../../src/ui/run-moments';

type Ride = ReturnType<typeof makeCore>;
const fileOf = (moment: string): LayoutFile =>
  JSON.parse(readFileSync('src/ui/laid/level_up/' + moment + '_sideways_phone.json', 'utf8'));

function ready(core: Ride) {
  stepTo(core, 'level_up');
  const hand = core.state()!.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected a live deal');
  for (let i = 0; i < handLimit() && core.state()!.run.gateTick < hand.inputFrom; i++) core.step();
  expect(core.state()!.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  return hand;
}

function pay(core: Ride) {
  const { handNo, cost } = ready(core);
  const paid: { handNo: number; xp: number }[] = [];
  core.onStep = (_, events) => {
    for (const event of events) {
      if (event.type === 'handSkipped') paid.push({ handNo: event.handNo, xp: event.xp });
    }
  };
  expect(core.act('run.card.tool_skip')).not.toBe('none');
  core.step();
  core.onStep = null;
  expect(paid.map(p => p.handNo)).toEqual([handNo]);
  return { ...paid[0]!, cost };
}

function preview(core: Ride, previous: ReturnType<typeof pay>) {
  const state = core.state()!;
  const { handMode, pauseTab, controllerLost, handMoment, toolKeys, lessonsSeen, lesson } = core.ui();
  const ui: RunUiFacts = { handMode, pauseTab, controllerLost, handMoment, toolKeys, lessonsSeen,
    ...(lesson ? { lesson: { device: lesson.device, paletteDefault: lesson.paletteDefault } } : {}) };
  const file = fileOf(core.screen().moment!);
  const before = structuredClone({ state, ui, file, previous });
  const elements = structuredClone(file.elements);
  bindGeneratedLesson(elements, file, state, ui);
  // Regression witness: an actual prior payout is a valid number, not a current quote.
  const result = bindQuotedTools(elements, file, state, ui, finger);
  expect({ state, ui, file, previous }).toEqual(before);
  expect(result.status).toBe('bound');
  const tool = elements.find(e => e.name === 'tool skip')!;
  expect(tool.off).not.toBe(true);
  const badge = tool.children!.find(e => e.text_key === 'run.card.tool_skip_xp')!;
  return badge.vars!.xp;
}

it('quotes the current deal before Skip even when the previous payment was smaller', () => {
  const core = makeCore('phoneSideways');
  core.setRideDevice('touch');
  toHand(core);
  const first = pay(core);
  oweHand(core);
  const second = pay(core);
  oweHand(core);
  const hand = ready(core);
  expect(hand.cost).toBeGreaterThan(second.cost);
  expect(second.cost).toBeGreaterThan(first.cost);
  const shown = preview(core, second);
  const actual = pay(core);
  expect(actual.handNo).toBe(hand.handNo);
  expect(actual.xp).toBeGreaterThan(second.xp);
  expect(shown).toBe(actual.xp);
});

const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const keys = (bindings: Bindings): HandToolInput => ({ lastDevice: 'keys', bindings, ownKeys, capCode });
const pad = (bindings: Bindings): HandToolInput =>
  ({ lastDevice: 'pad', bindings, ownButtons, promptsFamily, padPlace, padCap });
const tools = ['reroll', 'hold', 'banish', 'skip'] as const;

function draw(state: State, ui: RunUiFacts, file: LayoutFile | null, input: HandToolInput | null) {
  const bindings = input && 'bindings' in input ? input.bindings : null;
  const before = structuredClone({ state, file, bindings, ui });
  const elements = structuredClone(file?.elements ?? []);
  if (file) bindGeneratedLesson(elements, file, state, ui);
  const fresh = structuredClone(elements);
  const result = bindQuotedTools(elements, file, state, ui, input);
  expect({ state, file, bindings, ui }).toEqual(before);
  if (result.status === 'unresolved') expect(elements).toEqual(fresh);
  const tool = (name: string) => elements.find(e => e.name === 'tool ' + name)!;
  const xp = () => tool('skip').children!.find(e => e.text_key === 'run.card.tool_skip_xp')!.vars!.xp;
  return { result, tool, xp };
}

function current(core: Ride) {
  const { handMode, pauseTab, controllerLost, toolKeys, handMoment } = core.ui();
  const ui = { handMode, pauseTab, controllerLost, toolKeys, handMoment };
  return { state: core.state()!, ui, file: fileOf(core.screen().moment!) };
}

function touch(core: Ride) {
  const { state, ui, file } = current(core);
  const row = draw(state, ui, file, finger);
  expect(row.result.status).toBe('bound');
  for (const name of ['reroll', 'hold', 'banish'] as const) {
    const count = row.tool(name).children!.find(e => e.name === 'tool ' + name + ' count');
    expect(count?.text).toBe(String(state.charges[name]));
  }
  return row;
}

it('keeps the earned floor through reroll and Hold and pays exactly the quoted badge', () => {
  const core = makeCore('phoneSideways');
  core.setRideDevice('touch');
  toHand(core);
  const hand = ready(core);
  const original = { cost: hand.cost, op: hand.op, charges: { ...core.state()!.charges } };
  const open = touch(core).xp();
  expect(open).toBe(SKIP_FLOOR_XP);
  expect(core.act('run.card.tool_reroll')).not.toBe('none');
  core.step();
  expect(ready(core).op).toBeGreaterThan(original.op);
  expect(core.state()!.charges.reroll).toBeLessThan(original.charges.reroll);
  expect(touch(core).xp()).toBe(open);
  const place = ready(core).cards.findIndex(c => c.item !== null);
  expect(place).toBeGreaterThanOrEqual(0);
  expect(core.act('run.card.tool_hold')).not.toBe('none');
  const picking = touch(core);
  expect(picking.tool('hold').state).toBe('selected');
  expect(picking.tool('skip').off).toBe(true);
  expect(picking.xp()).toBe(open);
  expect(core.act('card:' + place)).not.toBe('none');
  core.step();
  expect(ready(core).cards[place]!.held).toBe(true);
  expect(core.state()!.charges.hold).toBeLessThan(original.charges.hold);
  const shown = touch(core).xp();
  expect(shown).toBe(open);
  expect(pay(core)).toEqual({ handNo: hand.handNo, cost: original.cost, xp: shown });
});

it('matches the event on each queued cost including a nonintegral return above the floor', () => {
  const core = makeCore('phoneSideways');
  core.setRideDevice('touch');
  toHand(core);
  const costs = new Set<number>();
  const credits = new Set<number>();
  let rounded = false;
  for (const next of [false, true, true, true]) {
    if (next) oweHand(core);
    ready(core);
    const shown = touch(core).xp();
    const paid = pay(core);
    expect(shown).toBe(paid.xp);
    const raw = paid.cost * settingNumber('skip_xp_share');
    if (raw > SKIP_FLOOR_XP && !Number.isInteger(raw)) {
      expect(shown).toBe(Math.floor(raw));
      rounded = true;
    }
    costs.add(paid.cost);
    credits.add(paid.xp);
  }
  expect(costs.size).toBe(4);
  expect(credits.size).toBeGreaterThan(2);
  expect(rounded).toBe(true);
});

it('prices the open hand rather than a later level already queued by the test', () => {
  const core = makeCore('phoneSideways');
  core.setRideDevice('touch');
  toHand(core);
  const open = ready(core);
  const xp = core.state()!.xp;
  // Same queue construction as hand-title-stage. No fabricated payout.
  for (let i = 0; i < 2; i++) {
    const cost = xpNeed(xp.level);
    xp.level++;
    xp.handQueue.push({ level: xp.level, cost });
  }
  expect(xp.level).toBeGreaterThan(open.level);
  const shown = touch(core).xp();
  const paid = pay(core);
  expect(paid.handNo).toBe(open.handNo);
  expect(shown).toBe(paid.xp);
  expect(shown).toBe(SKIP_FLOOR_XP);
});

// Deliberately isolated input maps on a real opening state; no browser,
// attachment history or save is being simulated by the following tests.
function opening() {
  const core = makeCore('phoneSideways');
  core.setRideDevice('touch');
  toHand(core);
  return { ...current(core), bindings: core.bindings() };
}

function labels(defaults: Keys, overrides?: Keys) {
  return Object.fromEntries(tools.flatMap(name => {
    const label = (overrides?.[name] ?? defaults[name]!).filter(x => x !== null)[0];
    return label === undefined ? [] : [[name, label]];
  }));
}

it('uses actual key slots after a null primary and never resurrects a cleared row', () => {
  const { state, ui, file, bindings } = opening();
  const defaults = ownKeys();
  expect(draw(state, ui, file, keys(bindings)).result)
    .toMatchObject({ reason: 'cap-space', by: 'keys', labels: labels(defaults) });
  const keyboard = bound(defaults, 'reroll', 1, defaults.reroll![0]!);
  expect(keyboard.reroll).toEqual([null, defaults.reroll![0]]);
  const override = { ...keyboard, banish: [null, null] };
  const input = keys({ ...bindings, keyboard: override });
  const changed = { ...ui, toolKeys: override };
  const result = draw(state, changed, file, input).result;
  expect(result).toMatchObject({ status: 'unresolved', reason: 'cap-space', by: 'keys' });
  expect('labels' in result && result.labels).toEqual(labels(defaults, override));
  expect(draw(state, ui, file, input).result).toEqual({ status: 'unresolved', reason: 'bindings' });
  expect(draw(state, changed, file, finger).result.status).toBe('bound');
  const none = Object.fromEntries(tools.map(t => [t, [null, null]]));
  expect(draw(state, { ...ui, toolKeys: none }, file, keys({ keyboard: none })).result.status).toBe('bound');
});

it('reads family resolved pad places and null first overrides rather than the keyboard', () => {
  const { state, ui, file, bindings } = opening();
  const row = settingRow(GAMEPAD_PROMPTS);
  if (row?.kind !== 'choice') throw new Error('No prompt families');
  const families = row.choices.filter(f => f !== row.default);
  expect(families).toContain(bindings.prompts);
  const base = ownButtons();
  const controller = { reroll: [null, base.banish![0]!], banish: [base.reroll![0]!], hold: [null] };
  for (const family of families) {
    const defaults = ownButtons(family);
    const bare = draw(state, ui, file, pad(heldIn({}, family))).result;
    expect(bare).toMatchObject({ reason: 'cap-space', by: 'pad', labels: labels(defaults) });
    const resolved = heldIn({ controller }, family);
    const result = draw(state, { ...ui, toolKeys: ownKeys() }, file, pad(resolved)).result;
    expect(result).toMatchObject({ reason: 'cap-space', by: 'pad' });
    expect('labels' in result && result.labels).toEqual({
      reroll: defaults.banish![0], banish: defaults.reroll![0], skip: defaults.skip![0],
    });
  }
});

it('rejects missing or ambiguous device facts without borrowing a lesson or sample', () => {
  const { state, ui, file, bindings } = opening();
  const missing: HandToolInput[] = [
    { lastDevice: 'pointer', fingerLast: false }, pad({}), pad({ prompts: 'unrecognized' }),
    { lastDevice: 'keys', bindings, ownKeys: () => ({}), capCode },
    pad({ ...bindings, controller: { hold: [] } }),
    pad({ ...bindings, controller: { skip: ownButtons(bindings.prompts).hold! } }),
  ];
  for (const input of [null, ...missing]) {
    expect(draw(state, ui, file, input).result).toEqual({ status: 'unresolved', reason: 'bindings' });
  }
});

it('keeps a synthetic supplies only deal dim and does not turn a quote into a charge', () => {
  const { state, ui } = opening();
  const copy = structuredClone(state);
  const hand = copy.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No hand to clone');
  hand.cards = withFallbacks([]);
  const row = draw(copy, ui, fileOf('hand_fallback_only'), finger);
  expect(row.result).toMatchObject({ status: 'bound', told: { skip: 'noItem' } });
  for (const tool of tools) expect(row.tool(tool).off).toBe(true);
  expect(copy.charges).toEqual(state.charges);
  expect(copy.xp).toEqual(state.xp);
});

it('rejects missing hosts stale deals inactive frames and invalid paid costs atomically', () => {
  const { state, ui, file } = opening();
  const copy = structuredClone(state);
  const hand = copy.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No deal');
  for (const host of [null, fileOf('hand_held_card'), { ...file, shape: 'computer' as const }]) {
    expect(draw(state, ui, host, finger).result).toEqual({ status: 'unresolved', reason: 'layout' });
  }
  expect(draw(state, { ...ui, controllerLost: true }, file, finger).result.status).toBe('unresolved');
  for (const cost of [NaN, Infinity, -hand.cost, 0]) {
    hand.cost = cost;
    expect(draw(copy, ui, file, finger).result).toEqual({ status: 'unresolved', reason: 'quote' });
  }
  hand.handNo++;
  expect(draw(copy, ui, file, finger).result).toEqual({ status: 'unresolved', reason: 'hand' });
  copy.run.overlay = null;
  expect(draw(copy, ui, file, finger).result).toEqual({ status: 'unresolved', reason: 'hand' });
});

it('refuses the outgoing choice on an actual timed core', () => {
  const core = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
  core.setRideDevice('touch');
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  for (let i = 0; i < handLimit() && core.ui().handMoment?.name !== 'rest'; i++) core.step();
  expect(core.ui().handMoment?.name).toBe('rest');
  const file = fileOf(core.screen().moment!);
  expect(core.act('run.card.tool_skip')).not.toBe('none');
  core.step();
  const { state, ui } = current(core);
  expect(ui.handMoment?.name).toBe('choice');
  expect(draw(state, ui, file, finger).result).toEqual({ status: 'unresolved', reason: 'before' });
});
