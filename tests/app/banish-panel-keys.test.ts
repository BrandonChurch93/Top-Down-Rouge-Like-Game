// THE KEYS AND THE BUTTONS OF THE BANISH PANEL, ON EVERY WINDOW (row O1873 of the keeper's list; the order of
// the screens app's builder of Dec 10, 2026, 4:48 AM MT: "which keys and buttons answer on the confirm panel
// today (Enter, Escape, the confirm and back of a controller, a click outside) ... Hold green what stands").
//
// THE PLAN: game-plan/SCREENS-run.md l.1050, "Banish confirm controls: Mouse click, touch tap, keyboard
// (`Enter`/`Space` on focused button), or controller `A` confirms `Banish` or `Cancel`; the confirm opens with
// `Cancel` in focus, cancel left and confirm right (LR354); `Cancel` returns cleanly to the hand with the Banish
// charge unspent"; l.1051, "Inside the Banish confirmation box, Back (`Escape`, controller `B`, Android Back; a
// prompt draws no Back arrow, LR242) activates `Cancel` and returns to the level-up hand without spending
// Banish"; game-plan/GAME-PLAN-exact-rules.md l.147, I4: "Controller D-pad and keyboard arrows move visible
// focus; A, Enter or the visible button activates the focused action"; game-plan/LEAD-RULINGS.md l.329, LR242
// (3): a prompt "has two worded buttons and neither an arrow nor an X". The lead's ruling of Dec 6, 2026,
// 10:23 PM MT (kit/PROGRESS.md, Decision 302): "B cancelling on the open prompt stays as built".
//
// tests/app/hand-back.test.ts holds Back on the confirm on the computer's window, by the two intents. HELD
// HERE, on each window of the showcase, on the page's own core, by the page's own road of a key (its code to
// `keyIntent` on the hand's ground, the intent to `takeIntent` with the page's focus) and of a button (a
// controller's press read by `PadReader`, its intents taken the same way), the keys and the buttons being the
// plan's own rows read from the plan (`planCaps`) and the game's own rows (`ownKeys`, `ownButtons`):
//  - THE PANEL: the two buttons are the only controls of the picture that take a press, CANCEL has the focus
//    at the opening and stands to the left of BANISH (or over it, where they do not stand side by side: none
//    does today);
//  - CONFIRM (the plan's keys of Confirm and the controller's button of it) presses the button in focus: on
//    CANCEL all is as CANCEL's own press leaves it, the charge unspent and the same hand standing; on BANISH,
//    after one step of the focus by the same device, all is as BANISH's own press leaves it, one charge of
//    Banish spent and no other;
//  - BACK (the plan's key of Back and the controller's button of it) answers as CANCEL does, wherever the
//    focus stands;
//  - the key of the game's row Banish answers as CANCEL does (the ruling above), wherever the focus stands;
//  - the arrows, Tab and the D-pad walk the focus between the two buttons and nowhere else, the panel
//    standing and the rules sent nothing;
//  - every other key and button of the hand's rows (Reroll, Hold, Skip, the quick picks, the tabs) is taken
//    by nothing: the panel stands, the focus stays, the rules are sent nothing.
// A CLICK OUTSIDE is the page's: src/app/game.ts `controlAt` (l.1632 to l.1641) gives a pointer's press to a
// control that takes one and lies under it, and to nothing else; the first clause above is what that leaves a
// press outside the two buttons. tests/app/banish-panel-check.mjs holds it on the built page.
// NOT HELD HERE, no line of the plan found for them: the second key of Pause's row and the controller's button
// of it, and the controller's button of the row Banish; each answers as CANCEL does today (MEASURED on
// dc49fd79, Dec 10, 2026, 4:54 AM MT, the four windows).
// No number of the game is typed and no word of it.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { PAD, PAD_AXES, PadReader, ownButtons, padPlace } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { PLAN_KEYS, QUICKS, ROW, capCode, keyIntent, ownKeys, planCaps } from '../../src/app/inputs/keyboard';
import { HAIR, RIDES_REAL_LOOP_MS, WINDOWS, foot } from './hand-head';
import { SEED, composed, stepTo, windowOf } from './helpers';

const HAND = 'level_up';
const PROMPT = 'banish_confirm';
const RIDE = 'menu.title.ride';
const FIRST_CARD = 'card:0';
const TOOL = 'run.card.tool_banish';
const CANCEL = 'run.card.cancel';
const BANISH = 'run.card.banish_confirm';
/** The ground of a key while the panel stands (src/app/game.ts `ground`: the hand's, for the hand and its panel). */
const GROUND = 'hand';
/** The plan's own names of the two actions (game-plan/GAME-PLAN-settings.md, the table of the logical actions). */
const PLAN = { confirm: 'Confirm', back: 'Back' } as const;

/** One press of a device, by the page's own road; what each of its intents was taken as. */
interface Press { name: string; device: 'keys' | 'controller'; press(core: Core, focus: Focus): Taken[] }
const key = (code: string): Press => ({
  name: `the key ${code}`,
  device: 'keys',
  press(core, focus) {
    const intent = keyIntent(code, GROUND, false, core.bindings());
    return intent === null ? [] : [takeIntent(core, focus, composed(core).controls, intent)];
  },
});
const button = (place: number): Press => ({
  name: `the controller's button ${place}`,
  device: 'controller',
  press(core, focus) {
    const pad = (down: boolean) => ({ connected: true, axes: Object.values(PAD_AXES).map(() => [].length), buttons: Array.from({ length: Math.max(...Object.values(PAD)) + [place].length }, (_, i) => ({ pressed: down && i === place })) });
    const reader = new PadReader();
    reader.read(pad(false), false, false, core.bindings());
    return reader.read(pad(true), false, false, core.bindings()).intents.map((intent) => takeIntent(core, focus, composed(core).controls, intent));
  },
});
const codesOf = (caps: readonly (string | null)[] | undefined): string[] => (caps ?? []).flatMap((cap) => { const code = cap === null ? null : capCode(cap); return code === null ? [] : [code]; });
const placesOf = (caps: readonly (string | null)[] | undefined): number[] => (caps ?? []).flatMap((cap) => { const place = cap === null ? null : padPlace(cap); return place === null ? [] : [place]; });

const CONFIRMS: Press[] = [...codesOf(planCaps(PLAN.confirm, PLAN_KEYS.keyboard)).map(key), ...placesOf(planCaps(PLAN.confirm, PLAN_KEYS.controller)).map(button)];
const BACKS: Press[] = [...codesOf(planCaps(PLAN.back, PLAN_KEYS.keyboard)).map(key), ...placesOf(planCaps(PLAN.back, PLAN_KEYS.controller)).map(button)];
const BANISH_KEYS: Press[] = codesOf(ownKeys()[ROW.banish]).map(key);
/** The focus's own keys and buttons, and one step of it by each device. */
const KEY_STEP = key('ArrowRight');
const PAD_STEP = button(PAD.right);
const WALKS: Press[] = [...['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].map(key), ...[PAD.left, PAD.right, PAD.up, PAD.down].map(button)];
const stepOf = (press: Press): Press => (press.device === KEY_STEP.device ? KEY_STEP : PAD_STEP);
/** The other rows of the hand: their keys and their buttons, less any that is a key or a button held above. */
const OTHER_ROWS = [ROW.reroll, ROW.hold, ROW.skip, ROW.previousTab, ROW.nextTab, ...QUICKS];
const held = new Set([...CONFIRMS, ...BACKS, ...BANISH_KEYS, ...WALKS].map((p) => p.name));
const OTHERS: Press[] = [
  ...OTHER_ROWS.flatMap((row) => codesOf(ownKeys()[row])).map(key),
  ...[ROW.reroll, ROW.hold, ROW.skip].flatMap((row) => placesOf(ownButtons()[row])).map(button),
].filter((p, at, all) => !held.has(p.name) && all.findIndex((q) => q.name === p.name) === at);

const hand = (core: Core) => {
  const overlay = core.state()!.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('No hand stands.');
  return overlay;
};
/** What must stand as it stood: the hand's number, its cards, the charges. */
const kept = (core: Core): string => JSON.stringify({ hand: hand(core).handNo, cards: hand(core).cards, charges: core.state()!.charges });
const sent = (core: Core): number => core.replay()!.inputs.length;
/** The hand, open and taking presses. */
function atRest(window: string): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, handMoment: true });
  core.act(RIDE);
  stepTo(core, HAND);
  while (core.ui().handMoment!.name !== 'rest') expect(core.step()).toBe(true);
  return core;
}
/** The panel opened over the first card, and the page's focus as the page keeps it. */
function asked(window: string): { core: Core; focus: Focus } {
  const core = atRest(window);
  core.act(TOOL);
  core.act(FIRST_CARD);
  expect(core.step()).toBe(true);
  expect(core.screen().id).toBe(PROMPT);
  expect(hand(core).banishAsk).not.toBeNull();
  return { core, focus: new Focus() };
}
const on = (core: Core, focus: Focus): string | null => focus.on(core.screen(), composed(core).controls);
/** The panel with the focus on a button of it: CANCEL as it opens, BANISH by one step of the device's own. */
function askedOn(window: string, where: string, step: Press): { core: Core; focus: Focus } {
  const opened = asked(window);
  expect(on(opened.core, opened.focus)).toBe(CANCEL);
  if (where !== CANCEL) step.press(opened.core, opened.focus);
  expect(on(opened.core, opened.focus)).toBe(where);
  expect(hand(opened.core).banishAsk, 'a step of the focus leaves the panel standing').not.toBeNull();
  return opened;
}
/** What a button's own press leaves, on a core of its own. */
function pressed(window: string, id: string): Core {
  const { core } = asked(window);
  expect(core.act(id)).not.toBe('none');
  expect(core.step()).toBe(true);
  return core;
}

it('the plan and the game give each kind of press here a key or a button', () => {
  expect([CONFIRMS.length, BACKS.length, BANISH_KEYS.length, OTHERS.length].every((n) => n > [].length), JSON.stringify([CONFIRMS, BACKS, BANISH_KEYS, OTHERS].map((list) => list.map((p) => p.name)))).toBe(true);
  // Confirm and Back, each by a key and by a button of the controller.
  for (const list of [CONFIRMS, BACKS]) expect([...new Set(list.map((p) => p.device))].sort()).toEqual([KEY_STEP.device, PAD_STEP.device].sort());
}, RIDES_REAL_LOOP_MS);

describe.each(WINDOWS)('the keys and the buttons of the Banish panel: %s', (window) => {
  it('the two buttons alone take a press; CANCEL has the focus at the opening and stands before BANISH', () => {
    const { core, focus } = asked(window);
    const live = composed(core).controls.filter((c) => c.enabled && !c.unseen);
    expect(live.map((c) => c.id).sort()).toEqual([CANCEL, BANISH].sort());
    expect(on(core, focus)).toBe(CANCEL);
    const [cancel, banish] = [live.find((c) => c.id === CANCEL)!, live.find((c) => c.id === BANISH)!];
    const beside = cancel.drawn.y < foot(banish.drawn) && banish.drawn.y < foot(cancel.drawn);
    expect(beside ? cancel.drawn.x + cancel.drawn.width <= banish.drawn.x + HAIR : foot(cancel.drawn) <= banish.drawn.y + HAIR, `CANCEL ${JSON.stringify(cancel.drawn)}, BANISH ${JSON.stringify(banish.drawn)}`).toBe(true);
    expect([window, beside], 'the two stand side by side, cancel left and confirm right (LR354)').toEqual([window, true]);
  }, RIDES_REAL_LOOP_MS);

  it.each(CONFIRMS.map((p) => [p.name, p] as const))('Confirm by %s presses the button in focus: CANCEL at the opening, BANISH after one step', (_name, press) => {
    const before = atRest(window);
    // On CANCEL.
    const cancelled = pressed(window, CANCEL);
    const { core, focus } = askedOn(window, CANCEL, stepOf(press));
    expect(press.press(core, focus)).toEqual(['input']);
    expect(core.step()).toBe(true);
    expect([core.screen().id, hand(core).banishAsk, core.state()!.run.pause]).toEqual([HAND, null, null]);
    expect(kept(core), 'the charge unspent, the same hand').toBe(kept(before));
    expect(core.replay()!.inputs).toEqual(cancelled.replay()!.inputs);
    // On BANISH.
    const banished = pressed(window, BANISH);
    const other = askedOn(window, BANISH, stepOf(press));
    expect(press.press(other.core, other.focus)).toEqual(['input']);
    expect(other.core.step()).toBe(true);
    expect(other.core.replay()!.inputs).toEqual(banished.replay()!.inputs);
    expect(other.core.state()!.charges).toEqual(banished.state()!.charges);
    const [was, now] = [before.state()!.charges, other.core.state()!.charges];
    expect(was.banish - now.banish, 'one charge of Banish is spent').toBe([press].length);
    expect({ ...now, banish: was.banish }, 'and no other').toEqual(was);
    expect(hand(other.core).handNo, 'the same hand stands').toBe(hand(before).handNo);
    expect(hand(other.core).banishAsk).toBeNull();
  }, RIDES_REAL_LOOP_MS);

  it.each([...BACKS, ...BANISH_KEYS].map((p) => [p.name, p] as const))('%s answers as CANCEL does, wherever the focus stands', (_name, press) => {
    const before = atRest(window);
    const cancelled = pressed(window, CANCEL);
    for (const where of [CANCEL, BANISH]) {
      const { core, focus } = askedOn(window, where, stepOf(press));
      expect(press.press(core, focus), `the focus on ${where}`).toEqual(['input']);
      expect(core.step()).toBe(true);
      expect([where, core.screen().id, hand(core).banishAsk, core.state()!.run.pause]).toEqual([where, HAND, null, null]);
      expect(kept(core), `the focus on ${where}: the charge unspent, the same hand`).toBe(kept(before));
      expect(core.replay()!.inputs, `the focus on ${where}`).toEqual(cancelled.replay()!.inputs);
    }
  }, RIDES_REAL_LOOP_MS);

  it('the arrows, Tab and the D-pad walk the focus between the two buttons and nowhere else; the panel stands', () => {
    const { core, focus } = asked(window);
    const [was, wasSent] = [kept(core), sent(core)];
    for (const walk of WALKS) {
      const from = on(core, focus);
      expect(walk.press(core, focus), walk.name).toEqual(['screen']);
      expect(core.step()).toBe(true);
      const to = on(core, focus);
      expect([walk.name, [CANCEL, BANISH].includes(to ?? ''), to !== from]).toEqual([walk.name, true, true]);
      expect([walk.name, core.screen().id, hand(core).banishAsk !== null, sent(core), kept(core)]).toEqual([walk.name, PROMPT, true, wasSent, was]);
    }
  }, RIDES_REAL_LOOP_MS);

  // PICK (game-plan/SCREENS-run.md l.1050 names what answers on the panel, the two buttons by a click, a tap,
  // `Enter`/`Space` and `A`, and l.1051 Back; game-plan/LEAD-RULINGS.md l.329, LR242 (3), gives a prompt two
  // worded buttons and nothing else): a key or a button of another row of the hand answers nothing there.
  it('every other key and button of the hand\'s rows is taken by nothing: the panel stands, the focus stays', () => {
    for (const where of [CANCEL, BANISH]) {
      const { core, focus } = askedOn(window, where, KEY_STEP);
      const [was, wasSent] = [kept(core), sent(core)];
      for (const other of OTHERS) {
        expect(other.press(core, focus).filter((taken) => taken !== 'none'), `${other.name}, the focus on ${where}`).toEqual([]);
        expect(core.step()).toBe(true);
        expect([other.name, core.screen().id, hand(core).banishAsk !== null, on(core, focus), sent(core), kept(core), core.state()!.run.pause]).toEqual([other.name, PROMPT, true, where, wasSent, was, null]);
      }
    }
  }, RIDES_REAL_LOOP_MS);
});
