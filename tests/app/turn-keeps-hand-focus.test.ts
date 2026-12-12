// THE KEYS' FOCUS ON AN OPEN HAND IS LOST AT A TURN OF THE WINDOW, PAUSE STANDING BETWEEN (the keeper's row
// O2949; floor reader 3's find, floor reader 4's page check tests/app/turn-focus-page-check.mjs on his head
// 46818c20, 20 cells marked EXPECTED FAIL; taken by floor reader 7 on the screens app builder's word of Dec
// 10, 2026, 10:45 PM MT).
//
// The rule, game-plan/rulings/LR515.md (h), l.21: "Then, if the family changed or either side of the window
// changed by more than 15% since the last layout, the game's own Pause shows in the new layout and the player
// resumes ... No restart, no lost run, and nothing lost on an open hand or prompt: an open page is laid again
// in the new family at the same moment and focus."
//
// What a player meets, by a keyboard: the first hand of a ride stands open; the keys walk the focus to a
// card that is not the first, to a tool, to a card of a pick step, or to CONFIRM of the Banish's asking; the
// window is turned to its pair; after the rest Pause stands in the pair's family; Escape resumes. The same
// screen and moment stand with the same controls, and the focus is on the first control of the screen: the
// first card, or CANCEL of the asking.
//
// THIS FILE HOLDS THE PART UNDER NODE: the app's core with the app's own Focus beside it, told as
// src/app/game.ts tells it (a picture tells the focus the screen, `Focus.on`; a key is read by the app's
// reader and taken by `takeIntent`; before a step the page tells the core the control the focus stands on,
// `tellHandFocus`). The built page with real keys is the page check's, not run here.
// Held in every cell (the four judged windows each turned to its pair; the hand as the page counts its
// moment and as a driven page does):
//   - Pause stands after the turn in the pair's family, and after Resume the same screen and moment stand
//     with the same controls that take a press;
//   - the focus that stood on a control of the hand stands on it again, and the fact of the focus the core
//     is told from it (`ui().handFocus`) says the same as before the turn;
//   - the Settings opened from that Pause and closed again change nothing of it.
//   - a hand kept so and never stood on again (the ride left from that Pause) is forgotten once a ride goes
//     on: a new hand that stands straight after a Pause has the focus on its first card (the Focus alone,
//     told screens and controls made here; a guard of the cure, green without it).
// The cells whose focus is on the first card hold today (the focus falls there anyway).
// NOT HELD HERE: a controller's focus (one `Focus` for the keys and the controller: src/app/game.ts), the
// mouse's (the control under the pointer). A finger has no focus.
//
// Typed here: the Title's road to a ride and the run's own names of the hand's and the Pause's controls, as
// the page check and tests/app/hand-focus.test.ts type them; the names of the judged windows of
// config/showcase.json, each with its pair; the keyboard's own names of keys (W3C UI Events,
// KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { PAUSE_SETTINGS, SETTINGS, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, listens, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, handLimit, stepTo, windowOf } from './helpers';
import { PAUSE, WINDOWS } from './pause-page';

const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown';
const RIDE = 'menu.title.ride';
const HAND = 'level_up';
const HOLD = 'run.card.tool_hold', BANISH = 'run.card.tool_banish', CONFIRM = 'run.card.banish_confirm';
const FIRST = 'first', LAST = 'last';
const CARD = /^card:\d+$/;
/** The four judged windows, each turned to its pair (the page check's own list). */
const TURNS: readonly (readonly [string, string])[] = [['phoneUpright', 'phoneSideways'], ['phoneSideways', 'phoneUpright'], ['wide', 'ipad'], ['ipad', 'wide']];
/**
 * The moments of the open hand (the page check's own): the controls pressed from the hand as it opens
 * (`last` is its last card), and the control the keys walk the focus to.
 */
const MOMENTS: readonly { name: string; road: readonly string[]; to: string }[] = [
  { name: 'the hand as it opens, the focus on its first card', road: [], to: FIRST },
  { name: 'the hand as it opens, the focus on its last card', road: [], to: LAST },
  { name: 'the hand as it opens, the focus on the Hold tool', road: [], to: HOLD },
  { name: 'the pick step of Hold, the focus on the last card', road: [HOLD], to: LAST },
  { name: 'the pick step of Banish, the focus on the last card', road: [BANISH], to: LAST },
  { name: 'the Banish\'s asking, the focus on CONFIRM', road: [BANISH, LAST], to: CONFIRM },
];
/** How the page counts the hand: its moment counted (the page a player has), or not (a driven page). */
const COUNTS = [true, false] as const;
/** The pictures given the page after Resume before it is read (the page check's own). */
const PICTURES_AFTER = 3;

/** A page on the first hand of a ride, open and taking presses, played by a keyboard, with the moment's own presses made and the focus walked to its control. */
function handPage(window: string, counted: boolean, moment: (typeof MOMENTS)[number], at: string) {
  const core: Core = createCore({ window: windowOf(window), seed: SEED, ...(counted ? { handMoment: true } : {}) });
  core.setAttached({ keyboard: true, controller: false });
  expect(core.act(RIDE), `${at}: the ride`).toBe('screen');
  stepTo(core, HAND);
  const shut = (): boolean => ((core.ui().handMoment ?? null) !== null ? core.ui().handMoment!.name !== 'rest' : core.state()!.run.gateTick < core.state()!.run.overlay!.inputFrom);
  for (let n = 0; n < handLimit() && shut(); n += 1) expect(core.step(), `${at}: the hand comes to rest`).toBe(true);
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** The controls that take a press, each once, in the order the composed screen holds them. */
  const live = (): string[] => [...new Set(controls().filter((c) => c.enabled).map((c) => c.id))];
  const cards = (): string[] => live().filter((id) => CARD.test(id));
  /** The page tells the core the control the focus stands on, while a hand stands open (src/app/game.ts, `tellHandFocus`). */
  const tell = (): void => {
    const open = core.state()?.run.overlay ?? null;
    if (open === null || open.kind !== 'hand') return;
    const id = focus.peek(core.screen(), controls());
    const on = id === null ? undefined : controls().find((c) => c.id === id);
    core.handFocus(on === undefined ? null : { id: on.id, name: on.name });
  };
  /** A picture of the page: the focus told to the core, a step, the screen told to the focus. */
  const picture = (): string | null => { tell(); core.step(); return focus.on(core.screen(), controls()); };
  const key = (code: string): void => {
    focus.on(core.screen(), controls());
    const intent = keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings());
    if (intent !== null) takeIntent(core, focus, controls(), intent);
    picture();
  };
  const now = (): string | null => focus.peek(core.screen(), controls());
  /** The focus brought to a control by steps, as many at most as the screen has controls. */
  const to = (id: string): void => {
    for (let i = 0; i < controls().length && now() !== id; i += 1) key(DOWN);
    expect(now(), `${at}: the keys walk the focus to ${id}`).toBe(id);
  };
  focus.on(core.screen(), controls());
  for (const step of moment.road) { to(step === LAST ? cards().at(-1)! : step); key(ENTER); }
  to(moment.to === FIRST ? cards()[0]! : moment.to === LAST ? cards().at(-1)! : moment.to);
  picture();
  /** What stands: the screen and its moment, the controls that take a press, the focus, the fact of it. */
  const stands = () => ({ screen: { ...core.screen() }, live: live(), focus: now(), fact: core.ui().handFocus ?? null });
  /** The window turned to its pair: the rest stepped out until Pause stands, as the page's pictures step it. */
  const turn = (pair: string): void => {
    const family = core.layout().family;
    core.setWindow(windowOf(pair));
    for (let n = 0; n < handLimit() && core.screen().id !== PAUSE; n += 1) picture();
    expect(core.screen().id, `${at}: after the turn Pause stands`).toBe(PAUSE);
    expect(core.layout().family, `${at}: Pause stands in the pair's family`).not.toBe(family);
  };
  /**
   * O3188 (game-plan/GAME-PLAN-exact-rules.md l.123, H3: "Resume an open hand or chest at its exact decision
   * state, with fresh input guard"): where Resume closes a Pause over an open hand the loop writes the hand's
   * guard anew (src/sim/contract/state.ts `guardAnew`), and the fact of the focus stands only while the hand
   * takes a press (src/app/core.ts `restable`, the PICK written at `handFocus`: the strip comes with the gate).
   * So the page is read once the hand takes a press again, as it is read at the hand's opening above, and one
   * picture more, in which the page tells the core its focus. The wait is asked to end: no silent pass.
   */
  const guarded = (): boolean => { const open = core.state()!.run.overlay; return shut() || (open !== null && core.state()!.run.gateTick < open.inputFrom); };
  const resume = (): void => {
    key(ESCAPE);
    for (let n = 0; n < PICTURES_AFTER; n += 1) picture();
    for (let n = 0; n < handLimit() && guarded(); n += 1) picture();
    expect(guarded(), `${at}: after Resume the hand takes a press again`).toBe(false);
    picture();
  };
  return { core, key, to, stands, turn, resume };
}

for (const window of TURNS.flat()) if (!WINDOWS.includes(window)) throw new Error(`config/showcase.json names no window "${window}"`);

describe('the keys\' focus on an open hand stands after a turn of the window and Resume (LR515 (h), O2949)', () => {
  for (const counted of COUNTS) for (const [from, pair] of TURNS) for (const moment of MOMENTS) {
    it(`${from} to ${pair}, the hand's moment ${counted ? 'counted' : 'not counted'}, ${moment.name}`, { timeout: RIDES_LOOP_MS }, () => {
      const at = `${from} to ${pair}, ${counted ? 'counted' : 'not counted'}, ${moment.name}`;
      const page = handPage(from, counted, moment, at);
      const before = page.stands();
      page.turn(pair);
      page.resume();
      const after = page.stands();
      expect(after.screen, `${at}: the same screen and moment stand after Resume`).toEqual(before.screen);
      expect(after.live, `${at}: with the same controls that take a press`).toEqual(before.live);
      expect(after.focus, `${at}: the focus stands on the control it stood on`).toBe(before.focus);
      expect(after.fact, `${at}: the fact of the focus says the same`).toEqual(before.fact);
    });
  }

  it.each(TURNS.map(([from, pair]) => ({ from, pair })))('$from to $pair: the Settings opened from that Pause and closed again, then Resume: the focus stands on the hand\'s last card', { timeout: RIDES_LOOP_MS }, ({ from, pair }) => {
    const at = `${from} to ${pair}, the Settings between`;
    const page = handPage(from, true, MOMENTS[1]!, at);
    const before = page.stands();
    page.turn(pair);
    page.to(PAUSE_SETTINGS);
    page.key(ENTER);
    expect(page.core.screen().id, `${at}: the Settings stand`).toBe(SETTINGS);
    page.key(ESCAPE);
    expect(page.core.screen().id, `${at}: Pause stands again`).toBe(PAUSE);
    expect(page.stands().focus, `${at}: the focus is on the row that opened the Settings`).toBe(PAUSE_SETTINGS);
    page.resume();
    const after = page.stands();
    expect(after.screen, `${at}: the same screen and moment stand after Resume`).toEqual(before.screen);
    expect(after.focus, `${at}: the focus stands on the control it stood on`).toBe(before.focus);
  });

  it('a hand left from the Pause of a turn is forgotten: the next hand, straight after a Pause, has the focus on its first card', { timeout: READS_FILES_MS }, () => {
    const focus = new Focus();
    const cards = ['card:0', 'card:1', 'card:2'].map((id) => ({ id, enabled: true }));
    const hand = { id: HAND, moment: 'hand_standard' }, pause = { id: PAUSE, moment: 'pause_build' };
    const rows = [{ id: PAUSE_SETTINGS, enabled: true }];
    expect(focus.on(hand, cards)).toBe(cards[0]!.id);
    expect(focus.move(hand, cards, -1)).toBe(true);
    expect(focus.on(hand, cards), 'the focus is walked to the last card').toBe(cards.at(-1)!.id);
    // The turn's Pause; the ride is left from it; another ride goes on, is paused by the player, and a hand opens as it resumes.
    focus.on(pause, rows);
    focus.on({ id: 'main_menu', moment: 'main' }, rows);
    focus.on({ id: LIVE_SCREENS[0]!, moment: 'ride' }, []);
    focus.on(pause, rows);
    expect(focus.on(hand, cards), 'a new hand: its first card').toBe(cards[0]!.id);
    // And the hand of the turn itself, straight after its Pause: the card the focus stood on.
    focus.move(hand, cards, -1);
    focus.on(pause, rows);
    expect(focus.on(hand, cards), 'the same hand after the turn\'s Pause: the card it stood on').toBe(cards.at(-1)!.id);
  });
});
