// Count pictures, page steps, gate ticks and world ticks separately. These are
// supplied frame times, not a measurement of a renderer or of a device.
import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { frameClock, onePicture } from '../../src/app/frame-clock';
import { holds } from '../../src/app/hand-moment/index';
import { momentData } from '../../src/app/hand-moment/data';
import { TapWatch } from '../../src/app/inputs/tap';
import { frame, frameRules } from '../../src/app/rules';
import { frameStallPauseS } from '../../src/data/index';
import { buildData, optionNumber, stepHz, ticksOf } from '../../src/sim/contract/index';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

const MS = 1000;
const card = 'card:0';
const confirm = 'run.card.banish_confirm';
const key = (core: Core) => core.screen().id + '/' + core.screen().moment;

function hand(core: Core) {
  const overlay = core.state()!.run.overlay;
  if (overlay?.kind !== 'hand') throw new Error('Expected an earned hand');
  return overlay;
}

// Re-hit the actual carried layout at release. The prompt owns a TapWatch
// lift, not a card rest (game.ts, onPointerUp).
function tap(core: Core, id: string) {
  const taps = new TapWatch();
  const control = composed(core).controls.find(c => c.id === id && c.enabled && !c.unseen)!;
  const { hit, drawn, enabled } = control;
  const point = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  expect(core.pressed(point)).toBe(true);
  core.setRideDevice('touch');
  expect(core.handRest(control)).toBe(id !== confirm);
  const pointer = 1;
  taps.begin({ pointer, id, screen: key(core), ...point, along: (point.x - drawn.x) / drawn.width });
  const page = composed(core);
  const at = ({ x, y }: typeof point) => [...page.controls].reverse().find(c => c.enabled && !c.unseen
    && x >= c.hit.x && x < c.hit.x + c.hit.width && y >= c.hit.y && y < c.hit.y + c.hit.height) ?? null;
  const lifted = id === confirm ? taps.lift(pointer)
    : releaseHand(core, taps, { pointer, id, enabled }, pointer, true, 0, at, point);
  expect(lifted?.screen).toBe(key(core));
  expect(at(lifted!)?.id).toBe(id);
  if (id === confirm) expect(core.pressed()).toBe(true);
  expect(taps.lift(pointer)).toBeNull();
  return core.act(lifted!.id, lifted!.along);
}

function deal() {
  const core = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  core.setTextSize(150);
  toHand(core);
  for (let n = 0; n < handLimit() && core.ui().handMoment?.name !== 'rest'; n++) core.step();
  expect(core.ui().handMoment?.name).toBe('rest');
  expect(core.ui().handOpen).toBe(0);
  expect(hand(core).cards).toHaveLength(3);
  return core;
}

function pictures(core: Core) {
  const clock = frameClock();
  let ms = 0;
  const picture = (delta: number) => {
    ms += delta;
    let carry = 0;
    onePicture(clock, ms, true, {
      step(seconds) { return core.frame(seconds); },
      idle() {}, paint(alpha) { carry = alpha; }, wait() {},
    });
    return carry;
  };
  // No land loading in this test. Start the observation clock as the page
  // does: one unstepped picture and then the zero-length first interval.
  const before = core.state()!.run.gateTick;
  picture(0);
  picture(0);
  expect(core.state()!.run.gateTick).toBe(before);
  return picture;
}

function refill(slow: boolean) {
  const core = deal();
  const picture = pictures(core);
  const state = core.state()!;
  const data = buildData();
  const lengths = momentData(optionNumber(state, data, 'cardInputDelayS'));
  const guard = ticksOf(lengths.guardS);
  const swap = ticksOf(lengths.chainSwapS);
  const settle = ticksOf(lengths.chainInputOpensS);
  const reopen = swap + settle;
  const held = Math.max(0, reopen - guard);
  expect(holds(lengths, false).swap).toBe(held);
  const choice = ticksOf(lengths.choiceS);
  const original = structuredClone(hand(core));
  const initial = structuredClone(state.charges);
  expect(initial.banish).toBe(1);
  const prior = composed(core).controls.find(c => c.id === card && c.enabled && !c.unseen)!;
  expect(prior.id).toBe(card);
  const camera = structuredClone(state.view);
  const world = state.clock.tick;
  const gate = () => state.run.gateTick;
  const picks = () => core.replay()!.inputs.filter(i => i.type === 'pick');
  const losses = () => core.replay()!.inputs.filter(i => i.type === 'focusLost');
  // A half-step phase on the first regular picture avoids rounding either
  // side of a whole tick. Subsequent regular pictures are one period apart.
  const period = MS / stepHz();
  const stall = frameStallPauseS() * MS;
  expect(tap(core, 'run.card.tool_banish')).toBe('screen');
  expect(tap(core, card)).toBe('input');
  picture(slow ? stall * 2 : period * 1.5);
  expect(core.screen().id).toBe('banish_confirm');
  expect(hand(core).banishAsk).toBe(0);
  expect(state.charges).toEqual(initial);
  const atConfirm = gate();
  expect(tap(core, confirm)).toBe('input');
  picture(slow ? stall * 2 : period);
  const refillGate = gate();
  expect(refillGate).toBe(atConfirm + 1);
  expect(hand(core).inputFrom).toBe(atConfirm + guard);
  expect(state.charges).toEqual({ ...initial, banish: initial.banish - 1 });
  expect(state.build.banished).toContain(original.cards[0]!.item);
  expect(hand(core).cards[0]!.item).not.toBe(original.cards[0]!.item);
  expect(hand(core).cards.slice(1)).toEqual(original.cards.slice(1));
  expect(core.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 0, before: original.cards });
  const replaced = structuredClone(hand(core));
  expect(replaced.banishAsk).toBeNull();
  expect(replaced.op).toBe(original.op + 1);
  expect(replaced.handNo).toBe(original.handNo);
  let elapsed = 0;
  let atDeadline: number | null = null;
  // Illustrative uneven stalls only. At 30 seconds this sequence has
  // delivered 22 pictures, not 30 seconds of logical page steps.
  const gaps = [1300, 1400];
  const budget = 30 * MS;
  for (let n = 0; n <= reopen; n++) {
    const moment = core.ui().handMoment!;
    expect(moment.name).toBe(n < swap ? 'swap' : n < reopen ? 'settle' : 'rest');
    expect(moment.step).toBe(n < swap ? n : n < reopen ? n - swap : null);
    expect(gate()).toBe(refillGate + Math.max(0, n - held));
    expect(state.run.pause).toBeNull();
    expect(state.clock.tick).toBe(world);
    expect(state.view).toEqual(camera);
    expect(hand(core)).toEqual(replaced);
    if (n === reopen) break;
    expect(core.handRest(prior)).toBe(false);
    expect(core.act(card)).toBe('none');
    if (n === reopen - 1) expect(gate()).toBe(replaced.inputFrom);
    const delta = slow ? gaps[n % gaps.length]! : period;
    if (slow && elapsed <= budget && elapsed + delta > budget) {
      expect(moment.name).toBe('settle');
      atDeadline = replaced.inputFrom - gate();
    }
    elapsed += delta;
    picture(delta);
  }
  expect(elapsed > budget).toBe(slow);
  expect(atDeadline).toBe(slow ? 10 : null);
  expect(gate()).toBe(replaced.inputFrom + 1);
  expect(core.handLift()).toBe('none');
  expect(losses()).toEqual([]);
  expect(picks()).toEqual([]);
  expect(core.ui().handOpen).toBe(0);
  const openGate = gate();
  expect(tap(core, card)).toBe('input');
  // The first page step shows choice 0. No rules pick until the whole
  // choice has elapsed; the world resumes on that same rules step.
  for (let n = 0; n < choice; n++) {
    picture(slow ? stall * 2 : period);
    expect(core.ui().handMoment).toMatchObject({ name: 'choice', step: n, steps: choice });
    expect(gate()).toBe(openGate);
    expect(state.clock.tick).toBe(world);
    expect(picks()).toEqual([]);
  }
  picture(slow ? stall * 2 : period);
  expect(picks()).toEqual([{ type: 'pick', position: 0, tick: openGate }]);
  expect(state.run.overlay).toBeNull();
  expect(state.clock.tick).toBe(world + 1);
  const trace = core.replay()!.inputs.filter(i => ['banish', 'confirm', 'pick'].includes(i.type));
  expect(trace.map(i => i.type)).toEqual(['banish', 'confirm', 'pick']);
  // Costs carried out from under a screen are spared until a nonstall
  // field frame rearms focus loss. A later field stall still pauses.
  picture(stall * 2);
  picture(stall * 2);
  expect(losses()).toEqual([]);
  expect(state.run.pause).toBeNull();
  picture(period * 1.5);
  picture(stall * 2);
  expect(losses()).toHaveLength(1);
  expect(state.run.pause).not.toBeNull();
  return { trace, replaced, openGate, world };
}

it('Banish reopens only after the refill settles and a fresh release picks once at either cadence', () => {
  expect(refill(true)).toEqual(refill(false));
});

it('Exactly the stall boundary clamps to the frame cap but a longer picture under the hand steps once', () => {
  const core = deal();
  const picture = pictures(core);
  const stall = frameStallPauseS();
  const rules = frameRules(buildData(), stall);
  const start = core.state()!.run.gateTick;
  expect(frame(0, stall, rules)).toMatchObject({ ticks: rules.maxSteps, clamped: true, stalled: false });
  picture(stall * MS);
  expect(core.state()!.run.gateTick).toBe(start + rules.maxSteps);
  expect(frame(0, stall * 2, rules)).toEqual({ ticks: 0, carry: 0, clamped: true, stalled: true });
  expect(picture(stall * MS * 2)).toBe(0);
  expect(core.state()!.run.gateTick).toBe(start + rules.maxSteps + 1);
  expect(core.state()!.run.pause).toBeNull();
});
