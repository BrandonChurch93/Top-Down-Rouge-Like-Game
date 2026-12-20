// The hand, hit boxes, press tracker and actions are real. Drive the input branches of
// game.ts without a DOM: no scrolling bars, no pointer travel in the mixed presses.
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
