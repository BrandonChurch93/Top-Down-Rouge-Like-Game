// The hand, hit boxes, press tracker and actions are real. Drive the input branches of
// game.ts without a DOM: no scrolling bars, no pointer travel in the mixed presses.
import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { TapWatch } from '../../src/app/inputs/tap';
import { TouchStick } from '../../src/app/inputs/touch';
import { restData } from '../../src/app/hand-moment/data';
import { stepHz } from '../../src/sim/index';
import type { Composed, Control } from '../../src/ui/compose';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

type Point = { x: number; y: number };
const screenKey = (core: Core) => core.screen().id + '/' + core.screen().moment;
const row = (page: Composed, id: string) => page.controls.find(c => c.id === id && c.enabled && !c.unseen)!;
const point = ({ hit }: Control): Point => ({ x: hit.x + hit.width / 2, y: hit.y + hit.height / 4 });

function at(page: Composed, p: Point, dimmed = false) {
  return [...page.controls].reverse().find(({ enabled, unseen, hit }) => (enabled || dimmed) && !unseen
    && p.x >= hit.x && p.y >= hit.y && p.x < hit.x + hit.width && p.y < hit.y + hit.height) ?? null;
}

function ready(core: Core) {
  for (let n = 0; n < handLimit(); n++) {
    const run = core.state()!.run;
    if (run.overlay?.kind === 'hand' && core.ui().handMoment?.name === 'rest'
      && run.gateTick >= run.overlay.inputFrom && core.screen().id === 'level_up') return run.overlay;
    core.step();
  }
  throw new Error('The earned hand did not reach its input gate');
}

function deal(win = 'phoneUpright', pct = 150) {
  const core = createCore({ window: windowOf(win), seed: SEED, handMoment: true });
  core.setTextSize(pct);
  toHand(core);
  const hand = ready(core);
  expect(hand.cards).toHaveLength(3);
  const stick = new TouchStick(1, name => core.store.setting(name));
  stick.fit(core.layout().scale * core.window().deviceScale);
  return { core, taps: new TapWatch(), focus: new Focus(), stick };
}
type Page = ReturnType<typeof deal>;

function land({ core, taps }: Page, id = 'card:0', pointer = 1) {
  const page = composed(core);
  expect(page.scrolls).toHaveLength(0);
  const p = point(row(page, id));
  expect(core.pressed(p)).toBe(true);
  if (core.window().touch) core.setRideDevice('touch');
  const under = at(page, p)!;
  expect(under.id).toBe(id);
  expect(core.handRest(under)).toBe(true);
  const along = (p.x - under.drawn.x) / under.drawn.width;
  taps.begin({ pointer, id, screen: screenKey(core), ...p, along });
  return { p, held: { pointer, id, enabled: under.enabled }, hit: under.hit };
}

// game.ts onPointerUp: re-hit the current composition at both ends, then act
// only on a tap the core gave back. Record the action, not just the visual state.
function lift({ core, taps, stick, focus }: Page, contact: ReturnType<typeof land>, seconds: number, end: Point | null = contact.p) {
  const { held } = contact;
  if (end) taps.stays(held.pointer, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
  const page = composed(core);
  const tap = releaseHand(core, taps, held, held.pointer, end !== null, seconds,
    p => at(page, p) ?? at(page, p, true), end);
  if (tap === null) return null;
  focus.press(core.screen(), tap.id);
  return { id: tap.id, action: core.act(tap.id, tap.along) };
}

function key({ core, focus }: Page, code: string) {
  expect(core.pressed()).toBe(true);
  core.setRideDevice('keys');
  core.setAttached({ keyboard: true });
  const page = composed(core);
  const move = keyIntent(code, 'hand', false, core.bindings());
  expect(takeIntent(core, focus, page.controls, move!)).toBe('screen');
  core.handFocus(row(page, focus.peek(core.screen(), page.controls)!));
  core.step();
}

const facts = (core: Core) => structuredClone({
  hand: core.state()!.run.overlay, charges: core.state()!.charges, mode: core.ui().handMode,
  actions: core.replay()!.inputs.filter(i => ['pick', 'hold', 'banish', 'skip', 'reroll'].includes(i.type)),
});

function interrupted(page: Page, contact: ReturnType<typeof land>, frames: number, open: number, before: ReturnType<typeof facts>) {
  const { core } = page;
  const seconds = frames / stepHz();
  expect(seconds).toBeLessThan(restData().longPressS);
  expect(core.ui().handOpen).toBe(open);
  const still = at(composed(core), contact.p)!;
  expect(still.id).toBe(contact.held.id);
  const dispatch = lift(page, contact, seconds);
  core.step();
  const trace = JSON.stringify({ at: contact.p, down: contact.hit, up: still.hit, seconds });
  expect({ dispatch, open: core.ui().handOpen }, trace).toEqual({ dispatch: null, open });
  expect(facts(core)).toEqual(before);
  expect(core.ui().handMoment?.name).toBe('rest');
  expect(core.handLift()).toBe('none');
}

it('A mouse opening the second card cannot let a stationary finger reopen the first at lift', () => {
  const page = deal();
  const { core } = page;
  const before = facts(core);
  expect(core.ui().handOpen).toBe(0);
  const contact = land(page);
  const picture = composed(core);
  // A mouse move after the touch clears fingerLast; tellHandFocus reads the hovered row.
  const hover = at(picture, point(row(picture, 'card:1')), true);
  expect(hover?.id).toBe('card:1');
  core.handFocus(hover);
  core.step();
  interrupted(page, contact, 1, 1, before);
});

it('Keys walking away and back cannot turn the original finger into a delayed pick', () => {
  const page = deal();
  const { core } = page;
  const before = facts(core);
  const contact = land(page);
  key(page, 'ArrowDown');
  expect(core.ui().handOpen).toBe(1);
  key(page, 'ArrowUp');
  interrupted(page, contact, 2, 0, before);
});

import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import { LiftChoice } from '../../src/app/lift-choice';
import { windowRestS } from '../../src/app/open';

function pad(buttons: number[]) {
  return { connected: true, axes: [], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 },
    (_, i) => ({ pressed: buttons.includes(i) })) };
}

it('A controller opening a new row cancels the old landing on the other one open hands and a fresh tap works', () => {
  for (const [win, pct] of [['phoneUpright', 125], ['phoneSideways', 125], ['phoneSideways', 150], ['ipad', 150]] as const) {
    const page = deal(win, pct);
    const { core, focus } = page;
    const before = facts(core);
    const contact = land(page);
    const picture = composed(core);
    const read = new PadReader().read(pad([PAD.down]), false, false, core.bindings());
    expect(read.active).toBe(true);
    core.setRideDevice('controller');
    for (const intent of read.intents) takeIntent(core, focus, picture.controls, intent);
    const on = focus.peek(core.screen(), picture.controls);
    expect(on).toBe('card:1');
    core.handFocus(row(picture, on!));
    core.step();
    interrupted(page, contact, 1, 1, before);
    expect(lift(page, land(page, 'card:1'), 1 / stepHz())).toEqual({ id: 'card:1', action: 'input' });
    core.step();
    expect(core.ui().handMoment?.name).toBe('choice');
  }
});

it('Focus crossing cards in the tap acceptance callback invalidates that very lift without consuming the next tap', () => {
  const page = deal();
  const { core } = page;
  const first = row(composed(core), 'card:0');
  expect(core.handRest(first)).toBe(true);
  let calls = 0;
  expect(core.handLift(1 / stepHz(), () => {
    calls++;
    core.handFocus(row(composed(core), 'card:1'));
    return core.pressed();
  })).toBe('none');
  expect(calls).toBe(1);
  expect(core.ui().handOpen).toBe(1);
  expect(lift(page, land(page), 1 / stepHz())).toEqual({ id: 'card:0', action: 'screen' });
  expect(core.ui().handOpen).toBe(0);
});

it('Null focus, the same card, a tool and an unrelated finger leave the original touch live', () => {
  const page = deal();
  const { core, taps } = page;
  const contact = land(page);
  const picture = composed(core);
  core.handFocus(null);
  core.handFocus(row(picture, 'card:0'));
  core.handFocus(row(picture, 'run.card.tool_reroll'));
  expect(releaseHand(core, taps, contact.held, 2, true, 0, p => at(picture, p), contact.p)).toBeNull();
  expect(taps.waits(contact.held.pointer)).toBe(true);
  expect(lift(page, contact, 1 / stepHz())).toEqual({ id: 'card:0', action: 'input' });
});

it('A focus change on a whole hand cannot cancel a valid touch or open an extra card', () => {
  const page = deal('phoneUpright', 100);
  const contact = land(page);
  page.core.handFocus(row(composed(page.core), 'card:1'));
  expect(page.core.ui().handOpen ?? null).toBeNull();
  expect(lift(page, contact, 1 / stepHz())).toEqual({ id: 'card:0', action: 'input' });
});

it('A tool keeps its own landing across a card focus change and the next interruption leaves Banish unspent', () => {
  const page = deal('ipad');
  const { core } = page;
  const tool = land(page, 'run.card.tool_banish');
  core.handFocus(row(composed(core), 'card:1'));
  expect(core.ui().handOpen).toBe(1);
  expect(lift(page, tool, 1 / stepHz())).toEqual({ id: 'run.card.tool_banish', action: 'screen' });
  core.step();
  expect(core.ui().handMode).toBe('banish');
  const before = facts(core);
  const contact = land(page, 'card:1');
  core.handFocus(row(composed(core), 'card:0'));
  core.step();
  interrupted(page, contact, 1, 0, before);
  expect(ready(core).banishAsk).toBeNull();
});

it('A completed read survives another focus until lift while a pending tap cannot turn into a late sheet', () => {
  const page = deal();
  const { core } = page;
  const before = facts(core);
  const contact = land(page);
  core.handRested(restData().longPressS);
  expect(core.ui().handDetail).toEqual({ card: 0 });
  core.handFocus(row(composed(core), 'card:1'));
  expect(core.ui().handDetail).toEqual({ card: 0 });
  expect(lift(page, contact, restData().longPressS)).toBeNull();
  expect(core.ui().handDetail ?? null).toBeNull();
  const pending = land(page, 'card:1');
  core.handFocus(row(composed(core), 'card:0'));
  core.handRested(restData().longPressS);
  expect(core.ui().handDetail ?? null).toBeNull();
  expect(lift(page, pending, restData().longPressS)).toBeNull();
  expect(facts(core)).toEqual(before);
});

it('Sliding off and returning, cancellation and a replacement finger never revive a dropped press', () => {
  const page = deal();
  const { core, taps, stick } = page;
  const before = facts(core);
  const first = land(page);
  const far = point(row(composed(core), 'card:2'));
  expect(taps.stays(first.held.pointer, far.x, far.y, (dx, dy) => stick.rests(dx, dy))).toBe(false);
  expect(lift(page, first, 1 / stepHz())).toBeNull();
  expect(lift(page, land(page), 1 / stepHz(), null)).toBeNull();
  const old = land(page);
  const next = land(page, 'card:1', 2);
  expect(releaseHand(core, taps, next.held, old.held.pointer, true, 0, p => at(composed(core), p), old.p)).toBeNull();
  expect(lift(page, next, 1 / stepHz())).toEqual({ id: 'card:1', action: 'screen' });
  expect(core.ui().handOpen).toBe(1);
  expect(facts(core)).toEqual(before);
});

it('A turn during contact drops the old press and resume waits for its fresh guard', () => {
  const page = deal();
  const { core, taps } = page;
  const before = facts(core);
  const old = land(page);
  const turns = core.turnsLaid();
  core.setWindow(windowOf('phoneSideways'));
  for (let n = 0; n <= Math.round(windowRestS() * stepHz()); n++) core.step();
  expect(core.turnsLaid()).not.toBe(turns);
  expect(core.screen().id).toBe('pause');
  // turnSeen in game.ts drops the page's watch as well as cancelling the core rest.
  taps.drop();
  core.handCancel();
  expect(lift(page, old, 1 / stepHz())).toBeNull();
  expect(core.act('run.pause.resume')).toBe('input');
  core.step();
  const run = core.state()!.run;
  expect(run.gateTick).toBeLessThan(run.overlay!.inputFrom);
  expect(core.handRest(row(composed(core), 'card:0'))).toBe(false);
  expect(ready(core).cards).toEqual(before.hand?.kind === 'hand' ? before.hand.cards : []);
  expect(facts(core).actions).toEqual(before.actions);
  expect(core.state()!.charges).toEqual(before.charges);
});

it('A held keyboard or controller confirm still belongs to the card pressed before focus moved', () => {
  for (const source of ['Enter', 'pad'] as const) {
    const page = deal();
    const { core, focus } = page;
    const lifts = new LiftChoice();
    const reader = new PadReader();
    const down = source === 'Enter' ? keyIntent(source, 'hand', false, core.bindings())
      : reader.read(pad([PAD.a]), false, false, core.bindings()).intents[0];
    expect(down?.kind).toBe('confirm');
    const list = composed(core);
    const on = row(list, focus.peek(core.screen(), list.controls)!);
    const handKey = () => screenKey(core) + '/' + ready(core).handNo;
    core.handFocus(on);
    expect(core.ui().handFocus).toEqual({ card: 0 });
    lifts.press(source, on.id, handKey());
    key(page, 'ArrowDown');
    expect(core.ui().handOpen).toBe(1);
    if (source === 'pad') expect(reader.read(pad([]), false, false, core.bindings()).lifted).toContain(PAD.a);
    const id = lifts.lift(source, handKey());
    expect(id).toBe('card:0');
    expect(core.pressed()).toBe(true);
    const lifted = row(composed(core), id!);
    core.handFocus(lifted);
    lifts.clear();
    focus.press(core.screen(), lifted.id);
    expect(core.act(lifted.id)).toBe('input');
    core.step();
    expect(core.ui().handMoment?.name).toBe('choice');
  }
});
