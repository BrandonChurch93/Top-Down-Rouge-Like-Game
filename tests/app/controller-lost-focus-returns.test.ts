// OWED (the keeper's row O3172 of Dec 11, 2026; floor reader 7): AFTER CONTROLLER LOST CLEARS, THE FOCUS
// RETURNS TO WHERE IT WAS.
//
// The ruling (game-plan/LEAD-RULINGS.md l.493, LR370): "CONTROLLER LOST over a hand, a chest or Pause is the
// same prompt in the same place as over live play (LR153). What is under it keeps its choices, its focus and
// its layout and is drawn dimmed as a whole, as any screen under a prompt ... Any fresh press on any device
// clears it and is used up; focus returns to where it was (exact rules I5)."
// The plan (game-plan/GAME-PLAN-settings.md l.324): "Any fresh press from keyboard, mouse, touch, or a
// connected controller (including tapping `Resume`) dismisses the overlay, consumes that press, flushes held
// steering, and restores the exact prior screen (... open card/chest/pause overlays return intact with no
// accidental pick or Collect)". game-plan/GAME-PLAN-exact-rules.md l.193, I5: "clears the interruption and
// restores the exact previous screen ... no accidental card choice".
//
// THE FAULT A PLAYER MEETS: a hand of cards is open and he has walked the focus to the card he wants, the
// second. His controller dies: CONTROLLER LOST. He presses a button to clear it. The hand is there again and
// the ring stands on the FIRST card; his next Confirm picks a card he did not choose. The same on the Pause
// (the focus stood on SETTINGS, it stands on the tab BUILD), on the Restart confirm (it stood on RESTART, it
// stands on CANCEL), on the Leave prompt, the End the run confirm and the Banish confirm. And on the Revive
// prompt: he had walked to FALL, the ring stands on RISE AGAIN, and his next Confirm spends a revive.
//
// WHAT IS ASKED, in each cell of tests/app/pause-page.ts (a keyboard alone on every window of the showcase, a
// controller alone on every window with touch), over a Level Up hand, the Banish confirm of that hand, the
// Pause, the Leave prompt, the End the run confirm, the Restart confirm and the Revive prompt (l.322 names it
// among the overlays a controller is lost over), the prompt cleared by Confirm and, on a page of its own, by
// Back:
//   the focus is walked a step at a time through the screen; at each stop that is not the control the focus
//   first stood on, the controller is lost and the prompt cleared by one fresh press: the focus is owed to
//   the control it stood on before.
// THE CONTROLS, green before and after: under the prompt RESUME alone has the focus; the one press clears it;
// the very screen that stood stands again (its id and its moment) and the rules have not moved (the state's
// hash); and each screen was walked to a stop or more.
// NOT HELD HERE: a chest, an evolution and a fusion (one control takes the focus there); a click or a tap; what is attached changing at the loss (the page's own telling of a
// controller gone and come back, src/app/game.ts, is not reached under Node: here the same device walks,
// loses and clears); the Settings, Remap keys and the Credits opened from a Pause, where no prompt shows
// until the Pause stands again; the ring drawn; a built page.
//
// No control is typed but the roads: the Pause's rows and the tool of the hand as tests/app/prompt-over.ts and
// tests/app/controller-lost-freeze.test.ts press them, the lethal hit by this test's hand with the revives of
// the data left (tests/app/revive-patch-follows.test.ts), and the prompt's own RESUME. The keys are the keyboard's
// own names (W3C UI Events, KeyboardEvent.code); the buttons are those the app's reader reads as the intent.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { settingNumber } from '../../src/data/index';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, stepTo, toHand } from './helpers';
import { CELLS, CONTROLLER, KEYBOARD, PAUSE } from './pause-page';

/** The limit of a test of this file: it rides the loop to a hand twice, to a Pause four times and to a Revive prompt once, and loses the controller at every stop of each. */
const TEST_MS = RIDES_LOOP_MS;
type Device = (typeof CELLS)[number]['device'];
const LOST = 'controller_lost';
const RESUME = 'run.ctrl.lost_resume';
const RIDE = 'menu.title.ride';
const KEY = { next: 'ArrowDown', confirm: 'Enter', back: 'Escape' } as const;
/** The screens of this file where the page reads a key on the hand's ground (src/app/game.ts, `ground`, `HAND`). */
const HAND_GROUND: readonly string[] = ['level_up', 'banish_confirm'];
const CARD = 'card:';
const CLEARS = ['confirm', 'back'] as const;
type Clear = (typeof CLEARS)[number];

const hand = (window: string): Core => { const core = makeCore(window); toHand(core); return core; };
const paused = (window: string): Core => { const core = makeCore(window); core.act(RIDE); core.step(); core.act(PAUSE); stepTo(core, PAUSE); return core; };
/** The Revive prompt of a ride just begun, its buttons taking a press (the overlay's own `inputFrom`, as `toHand` waits a hand's). */
const fallen = (window: string): Core => {
  const core = makeCore(window);
  core.act(RIDE);
  core.step();
  const state = core.state()!;
  state.rider.reviveLeft = settingNumber('revive_charges');
  state.rider.hp = 0;
  stepTo(core, 'revive_prompt');
  const overlay = core.state()!.run.overlay!;
  while (core.state()!.run.gateTick < overlay.inputFrom) core.step();
  return core;
};
const then = (core: Core, control: string, screen: string): Core => { core.act(control); stepTo(core, screen); return core; };
const firstCard = (core: Core): string => composed(core).controls.find((c) => c.enabled && c.id.startsWith(CARD))!.id;
/** The screens a controller is lost over, each with the road to it. */
const UNDER: readonly { name: string; screen: string; make: (window: string) => Core }[] = [
  { name: 'a Level Up hand', screen: 'level_up', make: hand },
  { name: 'the Banish confirm', screen: 'banish_confirm', make: (w) => { const core = hand(w); core.act('run.card.tool_banish'); return then(core, firstCard(core), 'banish_confirm'); } },
  { name: 'the Pause', screen: PAUSE, make: paused },
  { name: 'the Leave prompt', screen: 'leave_prompt', make: (w) => then(paused(w), 'run.pause.leave', 'leave_prompt') },
  { name: 'the End the run confirm', screen: 'end_run_confirm', make: (w) => then(then(paused(w), 'run.pause.leave', 'leave_prompt'), 'run.pause.leave_end_btn', 'end_run_confirm') },
  { name: 'the Restart confirm', screen: 'restart_confirm', make: (w) => then(paused(w), 'run.pause.restart', 'restart_confirm') },
  { name: 'the Revive prompt', screen: 'revive_prompt', make: fallen },
];
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page on a screen of a ride, played by one device alone: the app's core with the app's own Focus beside it, told as src/app/game.ts tells it. */
function page(window: string, device: Device, under: (typeof UNDER)[number]) {
  const at = `${window}, ${device}, ${under.name}`;
  const core = under.make(window);
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  expect(core.screen().id, `${at}: the screen stands`).toBe(under.screen);
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const on = (): string | null => focus.on(core.screen(), controls());
  /** The intents taken as the page takes them, then a picture; with `step`, a step of the core between (a press is an input of the next step). */
  const take = (intents: readonly (Intent | null)[], step = true): void => {
    on();
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    if (step) core.step();
    on();
  };
  const ground = () => (listens(core) ? 'listen' : HAND_GROUND.includes(core.screen().id) ? 'hand' : 'page');
  /** What the page's reader of the controller says of a fresh press of a button on the screen that stands (src/app/game.ts, `pollPad`). */
  const said = (place: number): Intent[] => new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
  /** The button the reader reads as this intent on the screen that stands. Found, not typed. */
  const placeOf = (kind: Intent['kind'], step?: number): number => {
    const place = Object.values(PAD).find((p) => said(p).some((i) => i.kind === kind && (step === undefined || (i as { step?: number }).step === step)));
    if (place === undefined) throw new Error(`${at}: the reader reads no button as ${kind}`);
    return place;
  };
  const press = (code: string, kind: Intent['kind'], way?: number, step = true): void =>
    (device === KEYBOARD ? take([keyIntent(code, ground(), false, core.bindings())], step) : take(said(placeOf(kind, way)), step));
  const next = (): void => press(KEY.next, 'focus', 1);
  /** The one press that clears the prompt, with no step of the core after it: the rules are read as the press left them. */
  const clear = (how: Clear): void => (how === 'confirm' ? press(KEY.confirm, 'confirm', undefined, false) : press(KEY.back, 'back', undefined, false));
  const lose = (): void => { core.setControllerLost(true); on(); };
  const to = (id: string): boolean => { for (let i = 0; i <= controls().length && on() !== id; i += 1) next(); return on() === id; };
  const stops = (): number => new Set(controls().filter((c) => c.enabled).map((c) => c.id)).size;
  return { at, core, on, next, clear, lose, to, stops };
}

type Walk = { walked: Record<string, number>; astray: string[]; amiss: string[] };
/** Each screen walked a stop at a time; at each stop the controller lost and the prompt cleared by one press. */
function walk(window: string, device: Device, how: Clear): Walk {
  const out: Walk = { walked: {}, astray: [], amiss: [] };
  for (const under of UNDER) {
    const p = page(window, device, under);
    const first = p.on();
    const stops = p.stops();
    out.walked[under.name] = 0;
    for (let i = 1; i < stops; i += 1) {
      p.next();
      const held = p.on();
      if (held === null || held === first) continue;
      const stood = p.core.screen();
      const hash = p.core.stateHash();
      p.lose();
      if (p.core.screen().id !== LOST || p.on() !== RESUME) out.amiss.push(`${p.at}, from ${held}: under the loss ${p.core.screen().id} stands with the focus on ${String(p.on())}`);
      p.clear(how);
      const now = p.core.screen();
      if (now.id !== stood.id || now.moment !== stood.moment) { out.amiss.push(`${p.at}, from ${held}: after ${how} ${now.id}/${String(now.moment)} stands, it was ${stood.id}/${String(stood.moment)}`); break; }
      if (p.core.stateHash() !== hash) out.amiss.push(`${p.at}, from ${held}: the rules moved under the prompt or by the press that cleared it`);
      out.walked[under.name]! += 1;
      // A step of the core and a picture, as the page goes on: the focus is read where a player sees it next.
      p.core.step();
      const back = p.on();
      if (back !== held) {
        out.astray.push(`${p.at}: the focus stood on ${held}; after the prompt cleared by ${how} it stands on ${String(back)}`);
        if (!p.to(held)) { out.amiss.push(`${p.at}: the focus does not come back to ${held} by steps`); break; }
      }
    }
  }
  return out;
}
const walks = new Map<string, Walk>();
const walked = (window: string, device: Device, how: Clear): Walk => {
  const key = `${window}, ${device}, ${how}`;
  if (!walks.has(key)) walks.set(key, walk(window, device, how));
  return walks.get(key)!;
};

describe('OWED (O3172, LR370), after Controller lost clears the focus returns to where it was', () => {
  for (const how of CLEARS) {
    for (const { window, device } of CELLS) {
      it(`${window}, ${device}, cleared by ${how}: the focus stands on the control it stood on before the loss`, { timeout: TEST_MS }, () => {
        const w = walked(window, device, how);
        console.log(`lost-focus: ${window}, ${device}, ${how}: stops walked ${Object.entries(w.walked).map(([name, n]) => `${name} ${n}`).join(', ')}; ${w.astray.length} left the focus elsewhere`);
        expect(w.astray).toEqual([]);
      });
    }
  }
});

describe('CONTROL: the prompt takes the focus, one press clears it, the screen and the rules stand as they stood', () => {
  for (const how of CLEARS) {
    for (const { window, device } of CELLS) {
      it(`${window}, ${device}, cleared by ${how}: RESUME has the focus under the loss; the same screen stands after; the rules have not moved; every screen was walked`, { timeout: TEST_MS }, () => {
        const w = walked(window, device, how);
        expect(w.amiss).toEqual([]);
        for (const under of UNDER) expect(w.walked[under.name], `${window}, ${device}, ${under.name}: stops at which the controller was lost`).toBeGreaterThan(0);
      });
    }
  }
});
