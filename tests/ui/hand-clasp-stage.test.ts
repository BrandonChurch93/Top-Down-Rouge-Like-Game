// The sideways phone has one open choice. Replacing its second row returns the
// open pane to the first row before the first row will take a finger again.
// Frame lengths below are inputs to Core, not measurements of a display.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { momentData } from '../../src/app/hand-moment/data';
import { Focus } from '../../src/app/inputs/intents';
import { TapWatch } from '../../src/app/inputs/tap';
import { TouchStick } from '../../src/app/inputs/touch';
import { frameStallPauseS } from '../../src/data/index';
import { buildData, ticksOf, type SimEvent } from '../../src/sim/contract/index';
import { frame, frameRules } from '../../src/sim/loop/accumulator';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed } from '../../src/ui/compose';
import { widths } from '../../src/ui/own-words';
import { textScales } from '../../src/ui/window-rule';
import { nameOf } from '../../src/ui/words';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });

function hand(core: Core) {
  const open = core.state()!.run.overlay;
  if (open?.kind !== 'hand') throw new Error('Expected the first earned hand');
  return open;
}

type Point = { x: number; y: number };
function at(page: Composed, p: Point) {
  return [...page.controls].reverse().find(c => c.enabled && !c.unseen
    && p.x >= c.hit.x && p.x < c.hit.x + c.hit.width
    && p.y >= c.hit.y && p.y < c.hit.y + c.hit.height) ?? null;
}

// Keep the same watch across the prompt and the refill. As in game.ts,
// a refused hand rest on a row falls through to act on down. It does NOT
// install a pending release, even when the hit remains under the finger.
function finger(core: Core) {
  const taps = new TapWatch(), focus = new Focus();
  const stick = new TouchStick(1, key => core.store.setting(key));
  stick.fit(core.layout().scale * core.window().deviceScale);
  const screen = () => core.screen().id + '/' + core.screen().moment;
  const pointer = 1;
  function down(id: string) {
    const page = composed(core);
    const target = page.controls.find(c => c.id === id && c.enabled && !c.unseen);
    if (!target) throw new Error('No live control for ' + id);
    const { x, y, width, height } = target.hit;
    const point = { x: x + width / 2, y: y + height / 2 };
    const hit = at(page, point)!;
    expect(hit.id).toBe(id);
    expect(core.pressed(point)).toBe(true);
    core.setRideDevice('touch');
    const along = (point.x - hit.drawn.x) / hit.drawn.width;
    const answer = core.screen().id === 'banish_confirm';
    const rest = core.handRest(hit);
    expect(taps.waits(pointer)).toBe(false);
    if (!rest && !answer) {
      focus.press(core.screen(), id);
      expect(core.act(id, along)).toBe('none');
      return { waiting: false, point };
    }
    expect(rest).toBe(!answer);
    taps.begin({ pointer, id, screen: screen(), ...point, along });
    return { waiting: true, point };
  }
  function tap(id: string) {
    const { waiting, point } = down(id);
    expect(waiting).toBe(true);
    const page = composed(core);
    expect(taps.stays(pointer, point.x, point.y, (dx, dy) => stick.rests(dx, dy))).toBe(true);
    const answer = core.screen().id === 'banish_confirm';
    const lifted = answer ? taps.lift(pointer)
      : releaseHand(core, taps, { pointer, id, enabled: true }, pointer, true, 0, p => at(page, p), point);
    expect(lifted).toMatchObject({ id, screen: screen() });
    if (answer) {
      expect(core.pressed()).toBe(true);
      expect(at(page, lifted!)?.id).toBe(id);
    }
    focus.press(core.screen(), lifted!.id);
    return core.act(lifted!.id, lifted!.along);
  }
  return { down, tap, taps, pointer };
}

it('Requires a new sideways phone landing after Banish even when the same row was touched at guard equality', () => {
  const core = createCore({ window: windowOf('phoneSideways'), seed: SEED, handMoment: true });
  core.setTextSize(pctOf(textScales().at(-1)!));
  toHand(core);
  for (let n = 0; n < handLimit() && core.ui().handMoment?.name !== 'rest'; n++) core.step();
  expect([core.layout().family, core.store.textSizePct(), core.ui().handOpen, core.ui().handMoment?.name])
    .toEqual(['sideways_phone', 150, 0, 'rest']);
  const state = core.state()!, run = state.run;
  const before = structuredClone({ hand: hand(core), charges: state.charges, banned: state.build.banished });
  expect(before.hand.handNo).toBe(1);
  expect(before.hand.cards).toHaveLength(3);
  expect(state.xp.handQueue).toHaveLength(0);
  const events: SimEvent[] = [];
  core.onStep = (_, batch) => events.push(...batch.filter(e => e.type === 'toolUsed' || e.type === 'handPicked'));
  const inputs = () => core.replay()!.inputs.filter(i =>
    ['banish', 'cancel', 'confirm', 'pick', 'skip', 'hold', 'reroll', 'focusLost'].includes(i.type));
  const { tap, down, taps, pointer } = finger(core);
  const tool = 'run.card.tool_banish';
  expect(tap(tool)).toBe('screen');
  core.step();
  expect(tap('card:0')).toBe('input');
  core.step();
  expect(hand(core).banishAsk).toBe(0);
  expect(tap('run.card.cancel')).toBe('input');
  core.step();
  expect({ hand: hand(core), charges: state.charges, banned: state.build.banished }).toEqual(before);
  expect(tap(tool)).toBe('screen');
  core.step();
  expect(tap('card:1')).toBe('screen');
  core.step();
  expect([core.ui().handOpen, hand(core).banishAsk, core.ui().handMode]).toEqual([1, null, 'banish']);
  expect(tap('card:1')).toBe('input');
  core.step();
  expect([core.screen().id, hand(core).banishAsk]).toEqual(['banish_confirm', 1]);

  const g = run.gateTick, world = state.clock.tick;
  const data = momentData(core.options().cardInputDelayS);
  const guard = ticksOf(data.guardS), swap = ticksOf(data.chainSwapS);
  const ready = swap + ticksOf(data.chainInputOpensS), held = ready - guard;
  const stall = frameStallPauseS(), rules = frameRules(buildData(), stall);
  const late = stall + 1 / rules.hz;
  expect(frame(0, stall, rules)).toMatchObject({ stalled: false, ticks: rules.maxSteps });
  expect(frame(0, late, rules)).toMatchObject({ stalled: true, ticks: 0 });
  expect(tap('run.card.banish_confirm')).toBe('input');
  expect(inputs().map(i => i.type)).toEqual(['banish', 'cancel', 'banish']);
  expect(state.charges).toEqual(before.charges);
  expect(events).toEqual([]);
  core.frame(late);
  const refill = structuredClone(hand(core));
  const old = before.hand.cards[1]!.item!, fresh = refill.cards[1]!.item!;
  expect(fresh).not.toBeNull();
  expect(fresh).not.toBe(old);
  expect(refill).toMatchObject({ handNo: 1, op: before.hand.op + 1, banishAsk: null, inputFrom: g + guard });
  expect([refill.cards[0], refill.cards[2]]).toEqual([before.hand.cards[0], before.hand.cards[2]]);
  expect(state.build.banished).toEqual([...before.banned, old]);
  const spent = { ...before.charges, banish: before.charges.banish - 1 };
  expect(state.charges).toEqual(spent);
  expect(events).toMatchObject([{ type: 'toolUsed', tool: 'banish', position: 1, handNo: 1 }]);
  expect(core.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 1, step: 0, before: before.hand.cards });

  // Single stalled pictures up to the late settle; one frame exactly at the
  // stall boundary takes a full clamped batch. Stop one step short of rest.
  const halfway = Math.ceil(swap / 2);
  for (let n = 0; n < ready - 1;) {
    expect(run.gateTick).toBe(g + 1 + Math.max(0, n - held));
    expect(core.ui().handMoment).toMatchObject(n < swap
      ? { name: 'swap', step: n } : { name: 'settle', step: n - swap });
    if (n === halfway - 1 || n === halfway) {
      const words = composed(core).items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i.text] : []);
      expect(words).toContain(nameOf(n < halfway ? old : fresh));
      expect(core.ui().handOpen).toBe(n < halfway ? 1 : 0);
    }
    if (n === 0 || n === guard) {
      expect(down('card:0').waiting).toBe(false);
      expect(taps.lift(pointer)).toBeNull();
      expect(core.handLift()).toBe('none');
    }
    const edge = n === guard;
    core.frame(edge ? stall : late);
    n += edge ? rules.maxSteps : 1;
  }
  expect(run.gateTick).toBe(refill.inputFrom);
  expect(core.ui().handMoment).toMatchObject({ name: 'settle', step: ready - swap - 1 });
  const stale = down('card:0');
  expect(stale.waiting).toBe(false);
  core.frame(late);
  expect([run.gateTick, core.ui().handMoment?.name, core.ui().handOpen]).toEqual([refill.inputFrom + 1, 'rest', 0]);
  expect(at(composed(core), stale.point)?.id).toBe('card:0');
  expect(taps.lift(pointer)).toBeNull();
  expect(core.handLift()).toBe('none');
  expect(hand(core)).toEqual(refill);
  expect([run.pause, state.clock.tick]).toEqual([null, world]);
  expect(inputs().map(i => i.type)).toEqual(['banish', 'cancel', 'banish', 'confirm']);
  expect(inputs().at(-1)).toMatchObject({ tick: g, type: 'confirm' });

  // The first fresh tap starts a choice, not an immediate grant. Only its
  // closing step sends the pick to the rules, on the original eligible tick.
  const first = run.gateTick, count = state.stats.cards;
  expect(tap('card:0')).toBe('input');
  for (let i = 0; i < ticksOf(data.choiceS); i++) {
    core.frame(late);
    expect(core.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step: i });
    expect([run.gateTick, state.stats.cards, state.clock.tick]).toEqual([first, count, world]);
    expect(events).toHaveLength(1);
  }
  core.frame(late);
  expect(events).toHaveLength(2);
  expect(events[1]).toMatchObject({ type: 'handPicked', handNo: 1, position: 0, card: refill.cards[0] });
  expect(inputs().map(i => i.type)).toEqual(['banish', 'cancel', 'banish', 'confirm', 'pick']);
  expect(inputs().at(-1)).toMatchObject({ tick: first, type: 'pick', position: 0 });
  expect(state.stats.cards).toBe(count + 1);
  expect(state.charges).toEqual(spent);
  expect(run.overlay).toBeNull();
});
