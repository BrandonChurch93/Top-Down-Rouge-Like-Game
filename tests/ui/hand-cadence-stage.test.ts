// Banish at tablet Text 150: the replacement in the rules, its first
// appearance in the carried hand and the first press it takes are distinct.
// The display times below are driven. No GPU, wall clock or save is involved.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { frameClock, onePicture } from '../../src/app/frame-clock';
import { capOf, framePace } from '../../src/app/frame-pace';
import { holds } from '../../src/app/hand-moment/index';
import { momentData } from '../../src/app/hand-moment/data';
import { TapWatch } from '../../src/app/inputs/tap';
import { frameStallPauseS } from '../../src/data/index';
import { buildData, ticksOf } from '../../src/sim/contract/index';
import { frame, frameRules } from '../../src/sim/loop/accumulator';
import { pctOf } from '../../src/ui/chest-extras';
import { widths } from '../../src/ui/own-words';
import { referenceSize, textScales } from '../../src/ui/window-rule';
import { nameOf } from '../../src/ui/words';
import { composed, handLimit, SEED, windowOf } from '../app/helpers';

const banish = 'run.card.tool_banish';
const confirm = 'run.card.banish_confirm';
const hold = 'run.card.tool_hold';
const stall = frameStallPauseS();
const rules = frameRules(buildData(), stall);
const ms = 1000;
// Round UP to microseconds so the first frame is a full tick, not 0.999...
const ordinary = Math.ceil(ms * ms / rules.hz) / ms;
const slow = 3 * stall * ms;
const lengths = momentData();
const guard = ticksOf(lengths.guardS);
const swap = ticksOf(lengths.chainSwapS);
const settle = ticksOf(lengths.chainInputOpensS);
const chain = swap + settle;

beforeAll(async () => { await widths(); });

function hand(core: Core) {
  const h = core.state()!.run.overlay;
  if (h?.kind !== 'hand') throw new Error('The earned hand is missing');
  return h;
}

function tablet(calm: boolean) {
  const { width, height } = referenceSize('ipad');
  const window = { ...windowOf('ipad'), name: null, width, height, deviceScale: 1 };
  const core = createCore({ window, seed: SEED, handMoment: true, deviceReduceMotion: calm });
  core.setTextSize(pctOf(textScales().at(-1)!));
  expect([core.layout().family, core.store.textSizePct()]).toEqual(['ipad', 150]);
  const clock = frameClock(), pace = framePace();
  let time = 0, carry = 0, pictures = 0;
  // As in the ready page loop: skipped display callbacks do not reach the
  // clock. frame() below predicts the accumulator only; ONLY core.frame steps.
  function advance(delta: number) {
    time += delta;
    if (!pace.draws(time, capOf(core.store.setting('frame_cap')))) return false;
    onePicture(clock, time, core.state() !== null && !core.holding(), {
      idle() {},
      step(seconds) {
        const f = frame(carry, seconds, rules);
        carry = core.frame(seconds);
        if (carry !== f.carry) throw new Error('The accumulator and the page diverged');
        return carry;
      },
      paint() { pictures++; },
      wait() {},
    });
    return true;
  }
  core.act('menu.title.ride');
  let entrance = 0;
  for (let n = 0; n < handLimit(); n++) {
    advance(ordinary);
    const phase = core.ui().handMoment?.name;
    if (phase === 'entrance') entrance++;
    if (phase === 'rest' && core.state()!.run.gateTick >= hand(core).inputFrom) break;
  }
  expect(entrance).toBe(ticksOf(calm ? lengths.reduceMotionInputOpensS : lengths.inputOpensS));
  expect([core.screen().id, hand(core).handNo, core.ui().handOpen]).toEqual(['level_up', 1, 0]);
  return { core, advance, now: () => time, count: () => pictures };
}

// Freshly composed at every request. Check both ends of an unmoved contact
// against the actual hit boxes, last live control first (game.ts controlAt).
function contact(core: Core, id: string) {
  const list = composed(core).controls.slice().reverse();
  const hit = list.find(c => c.id === id && c.enabled && !c.unseen);
  if (!hit) throw new Error('No live target for ' + id);
  const at = ({ x, y }: { x: number; y: number }) => list.find(c => c.enabled && !c.unseen
    && x >= c.hit.x && y >= c.hit.y && x < c.hit.x + c.hit.width && y < c.hit.y + c.hit.height) ?? null;
  const point = { x: hit.hit.x + hit.hit.width / 2, y: hit.hit.y + hit.hit.height / 2 };
  expect(at(point)?.id).toBe(id);
  expect(core.pressed(point)).toBe(true);
  const screen = core.screen();
  const pointer = 1;
  const taps = new TapWatch();
  taps.begin({ pointer, id, screen: screen.id + '/' + screen.moment, ...point, along: undefined });
  return { hit, at, point, pointer, taps };
}

function tap(core: Core, id: string) {
  const { hit, at, point, pointer, taps } = contact(core, id);
  expect(core.handRest(hit)).toBe(true);
  const lifted = releaseHand(core, taps, { pointer, id, enabled: hit.enabled }, pointer, true, 0, at, point);
  expect(lifted?.id).toBe(id);
  return core.act(lifted!.id, lifted!.along);
}

function spent(calm: boolean, interval: number) {
  const page = tablet(calm);
  const { core, advance } = page;
  const state = core.state()!;
  const before = structuredClone({ cards: hand(core).cards, charges: state.charges, op: hand(core).op });
  expect(tap(core, banish)).toBe('screen');
  expect(advance(ordinary)).toBe(true);
  expect(core.screen().moment).toBe('hand_pick_banish');
  expect(tap(core, 'card:0')).toBe('input');
  expect(advance(ordinary)).toBe(true);
  expect([core.screen().id, hand(core).banishAsk]).toEqual(['banish_confirm', 0]);
  // The prompt answers on the lift without starting a hand rest.
  const { taps, pointer, point, at, hit } = contact(core, confirm);
  expect(core.handRest(hit)).toBe(false);
  const answer = taps.lift(pointer)!;
  expect(core.pressed()).toBe(true);
  expect(answer.screen).toBe(core.screen().id + '/' + core.screen().moment);
  expect(at(point)?.id).toBe(answer.id);
  const g = state.run.gateTick;
  expect(core.act(answer.id)).toBe('input');
  expect(state.charges).toEqual(before.charges);
  expect(hand(core).cards).toEqual(before.cards);
  const paints = page.count();
  expect(advance(1)).toBe(false);
  expect([page.count(), state.run.gateTick, state.charges.banish]).toEqual([paints, g, before.charges.banish]);
  // Put the slow arm on integral ms, so a later exact stall boundary
  // cannot round up by a fraction of a microsecond as timestamps grow.
  const left = interval - 1;
  expect(advance(interval === slow ? Math.ceil(page.now() + left) - page.now() : left)).toBe(true);
  const after = hand(core);
  expect([core.screen().id, after.op, after.banishAsk]).toEqual(['level_up', before.op + 1, null]);
  expect([state.run.gateTick, after.inputFrom]).toEqual([g + 1, g + guard]);
  expect(core.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 0, step: 0, before: before.cards });
  const old = before.cards[0]!.item!, fresh = after.cards[0]!.item!;
  expect(state.build.banished).toContain(old);
  expect(fresh).not.toBeNull();
  expect(fresh).not.toBe(old);
  const charges = { ...before.charges, banish: before.charges.banish - 1 };
  expect(state.charges).toEqual(charges);
  const refill = structuredClone(after.cards);
  function unchanged() {
    expect(core.state()!.charges).toEqual(charges);
    expect(hand(core).cards).toEqual(refill);
    expect(core.replay()!.inputs.filter(i => i.type === 'confirm').map(i => i.tick)).toEqual([g]);
    expect(core.replay()!.inputs.some(i => i.type === 'hold' || i.type === 'pick')).toBe(false);
  }
  expect(core.act(confirm)).toBe('none');
  unchanged();
  return { ...page, g, unchanged, old, fresh };
}

function blocked(core: Core) {
  const hit = contact(core, hold).hit;
  expect(core.handRest(hit)).toBe(false);
  expect(core.handLift()).toBe('none');
  expect(core.act(hit.id)).toBe('none');
  expect(core.ui().handMode).toBe('pick');
}

function uninterrupted(calm: boolean, interval: number, waitOne: boolean) {
  const { core, advance, now, g, unchanged, old, fresh } = spent(calm, interval);
  const paid = now(), world = core.state()!.clock.tick;
  const held = holds(lengths, calm).swap;
  expect(held).toBe(chain - guard);
  const firstNew = Math.ceil(swap / 2);
  for (let n = 0; n <= chain; n++) {
    if (n > 0) expect(advance(interval)).toBe(true);
    const m = core.ui().handMoment!;
    const run = core.state()!.run;
    const phase = n < swap ? 'swap' : n < chain ? 'settle' : 'rest';
    const step = n < swap ? n : n < chain ? n - swap : null;
    expect([run.gateTick, hand(core).inputFrom, m.name, m.step], 'picture after spend ' + n)
      .toEqual([g + 1 + Math.max(0, n - held), g + guard, phase, step]);
    expect([core.state()!.clock.tick, run.pause]).toEqual([world, null]);
    if (n === 0 || n === firstNew - 1 || n === firstNew || n === chain) {
      const names = composed(core).items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i.text] : []);
      expect(names).toContain(nameOf(n < firstNew ? old : fresh));
    }
    if (n < swap) expect(m.parts.swap).toBeCloseTo(n / swap);
    if (n === 0 || n === guard || n === chain - 2 || n === chain - 1) blocked(core);
  }
  expect(now() - paid).toBeCloseTo(chain * interval);
  expect(core.replay()!.inputs.some(i => i.type === 'focusLost')).toBe(false);
  if (waitOne) {
    const hit = contact(core, hold).hit;
    expect(core.handRest(hit)).toBe(true);
    core.handCancel();
    expect(core.handLift()).toBe('none');
    expect(advance(interval)).toBe(true);
    expect(core.state()!.run.gateTick).toBe(g + guard + 2);
  }
  expect(tap(core, hold)).toBe('screen');
  expect(core.ui().handMode).toBe('hold');
  expect(advance(interval)).toBe(true);
  expect(core.screen().moment).toBe('hand_pick_hold');
  unchanged();
}

it('takes a fresh tablet press only at rest even when the refill guard is already equal', () => {
  uninterrupted(false, ordinary, false);
});

it('keeps the same refill steps when reduced motion shortens the opening', () => {
  uninterrupted(true, ordinary, true);
});

it('advances one page step per stalled picture without pausing or spending twice', () => {
  expect(frame(0, slow / ms, rules)).toMatchObject({ stalled: true, ticks: 0, carry: 0 });
  uninterrupted(false, slow, false);
});

it('keeps the reduced motion refill guarded through slow pictures and accepts a later tap', () => {
  uninterrupted(true, slow, true);
});

it('distinguishes a clamped picture from a stall and rearms the refill on a real focus interruption', () => {
  const { core, advance, g, unchanged } = spent(false, slow);
  const edge = frame(0, stall, rules);
  expect(edge).toMatchObject({ stalled: false, clamped: true, ticks: rules.maxSteps });
  let n = 0;
  while (n + edge.ticks < chain) {
    expect(advance(stall * ms)).toBe(true);
    n += edge.ticks;
    expect(core.state()!.run.gateTick).toBe(g + 1 + Math.max(0, n - holds(lengths, false).swap));
  }
  while (n < chain - 1) { expect(advance(slow)).toBe(true); n++; }
  expect([core.state()!.run.gateTick, core.ui().handMoment!.name]).toEqual([g + guard, 'settle']);
  blocked(core);
  core.focusLost();
  expect(advance(slow)).toBe(true);
  expect(core.state()!.run.pause).not.toBeNull();
  expect(core.replay()!.inputs.filter(i => i.type === 'focusLost')).toHaveLength(1);
  expect(advance(slow)).toBe(true);
  expect(core.act(hold)).toBe('none');
  const resume = core.state()!.run.gateTick;
  expect(core.pressed()).toBe(true);
  expect(core.act('run.pause.resume')).toBe('input');
  expect(advance(slow)).toBe(true);
  expect(core.state()!.run.pause).toBeNull();
  expect(hand(core).inputFrom).toBe(resume + guard);
  expect(core.ui().handMoment!.name).toBe('rest');
  for (let k = 1; k < guard; k++) {
    expect(core.state()!.run.gateTick).toBe(resume + k);
    if (k === 1 || k === guard - 1) blocked(core);
    expect(advance(ordinary)).toBe(true);
  }
  expect(core.state()!.run.gateTick).toBe(hand(core).inputFrom);
  expect(tap(core, hold)).toBe('screen');
  unchanged();
});
