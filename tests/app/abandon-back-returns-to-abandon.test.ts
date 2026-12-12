// FLOOR READER 7'S FAULT 23 (Dec 10, 2026): ON THE SIDEWAYS PHONE, BACK FROM THE ABANDON CONFIRM LEAVES THE
// FOCUS ON THE FIRST TILE OF THE RESUME PANEL, NOT ON `ABANDON`.
//
// The rule (game-plan/GAME-PLAN-settings.md l.316): "Destructive modals (`End the run`, `Abandon`, `Delete
// save`, `Banish carried item`) default focus to `Cancel` ... Closing a modal restores focus to the exact
// button or grid tile that opened it." LR392: "the prompt opens with `CANCEL` in focus". The Back table
// (game-plan/GAME-PLAN-exact-rules.md, I4): "Resume run | Title or Main | Closes panel and keeps the saved
// ride".
//
// What a player meets, by a keyboard or a controller: a ride saved by SAVE AND LEAVE; on Main the Resume card,
// its panel, `ABANDON`: the confirm stands with the focus on CANCEL. Back (or CANCEL): the panel stands again.
// On the sideways phone, where the panel's tiles take the focus (LR500: "the focus on it shows its name"), the
// focus is on the first weapon's tile, not on `ABANDON`. On the other windows it is on `ABANDON` only because
// `ABANDON` is the panel's first control there; the test holds all of them.
// Held beside it, sound today: the confirm opens on CANCEL in every window; the panel closed by Back leaves
// the focus on the Resume card of Main, and the saved ride is kept.
//
// The page is the app's core over a store in memory (tests/app/resume-road.test.ts makes it so) with the
// app's own Focus beside it, told as src/app/game.ts tells it. Typed here: the Title's road to a ride and the
// run's own names of the Pause's controls, as tests/app/resume-road.test.ts types them; the keyboard's own
// names of keys (W3C UI Events, KeyboardEvent.code).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { CANCEL, screens as ABANDON_SCREENS } from '../../src/ui/binders/abandon_confirm';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import { ABANDON, screens as PANEL_SCREENS } from '../../src/ui/binders/resume_panel';
import { RIDE } from '../../src/ui/binders/title';
import type { Device } from '../../src/ui/binders/remap_keys';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';
import { CELLS, CONTROLLER, KEYBOARD, PAUSE } from './pause-page';

const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown';
const LEAVE = 'run.pause.leave', SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const [MAIN] = MAIN_SCREENS, [PANEL] = PANEL_SCREENS, [CONFIRM] = ABANDON_SCREENS;
/** The ways the confirm is closed with nothing done: the device's Back, and CANCEL pressed. */
const WAYS = ['Back', 'CANCEL'] as const;

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page over a store in memory, played by one device alone, on Main with a ride saved by SAVE AND LEAVE. */
async function savedPage(window: string, device: Device, at: string) {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const picture = (): string | null => focus.on(core.screen(), controls());
  /** The intents taken, the store's answer heard, one step of the core, a picture. */
  const take = async (intents: readonly (Intent | null)[]): Promise<void> => {
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    await saves.retry();
    core.step();
    picture();
  };
  const said = (place: number): Intent[] => new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
  const placeOf = (kind: Intent['kind'], step?: number): number => {
    const place = Object.values(PAD).find((p) => said(p).some((i) => i.kind === kind && (step === undefined || (i as { step?: number }).step === step)));
    if (place === undefined) throw new Error(`${at}: the reader reads no button as ${kind}`);
    return place;
  };
  const key = (code: string): Promise<void> => { picture(); return take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]); };
  const button = (place: number): Promise<void> => { picture(); return take(said(place)); };
  const confirm = (): Promise<void> => (device === KEYBOARD ? key(ENTER) : button(placeOf('confirm')));
  const back = (): Promise<void> => (device === KEYBOARD ? key(ESCAPE) : button(placeOf('back')));
  const next = (): Promise<void> => (device === KEYBOARD ? key(DOWN) : button(placeOf('focus', 1)));
  const to = async (id: string): Promise<void> => {
    for (let i = 0; i < controls().length && picture() !== id; i += 1) await next();
    expect(picture(), `${at}: the focus comes to ${id} by steps`).toBe(id);
  };
  const press = async (id: string): Promise<void> => { await to(id); await confirm(); };
  const screen = (): string => core.screen().id;

  expect(core.act(RIDE), `${at}: the ride`).toBe('screen');
  core.step();
  core.act(PAUSE);
  for (let i = 0; i < CELLS.length && screen() !== PAUSE; i += 1) core.step();
  expect(screen(), `${at}: the Pause`).toBe(PAUSE);
  await saves.retry();
  await press(LEAVE);
  await press(SAVE_AND_LEAVE);
  expect(screen(), `${at}: Main after SAVE AND LEAVE`).toBe(MAIN);
  expect(saves.run(), `${at}: a ride is saved`).not.toBeNull();
  return { core, saves, picture, confirm, back, to, press, screen };
}

describe('Back from the Abandon confirm puts the focus on ABANDON, and the panel closed on the Resume card (GAME-PLAN-settings.md l.316)', () => {
  for (const { window, device } of CELLS) for (const way of WAYS) {
    it(`${window}, ${device}: the Resume card, ABANDON, then ${way}: the panel stands with the focus on ABANDON; Back again: Main with the focus on the card`, { timeout: RIDES_LOOP_MS }, async () => {
      const at = `${window}, ${device}, ${way}`;
      const page = await savedPage(window, device, at);
      await page.press(RESUME_CARD);
      expect(page.screen(), `${at}: the Resume panel stands`).toBe(PANEL);
      await page.press(ABANDON);
      expect(page.screen(), `${at}: the Abandon confirm stands`).toBe(CONFIRM);
      expect(page.picture(), `${at}: the confirm opens with CANCEL in focus (LR392)`).toBe(CANCEL);
      if (way === 'Back') await page.back(); else await page.press(CANCEL);
      expect(page.screen(), `${at}: the Resume panel stands again`).toBe(PANEL);
      expect(page.saves.run(), `${at}: the saved ride is kept`).not.toBeNull();
      expect(page.picture(), `${at}: the focus is on the button that opened the confirm`).toBe(ABANDON);
      await page.back();
      expect(page.screen(), `${at}: Main stands again`).toBe(MAIN);
      expect(page.saves.run(), `${at}: the saved ride is kept`).not.toBeNull();
      expect(page.picture(), `${at}: the focus is on the card that opened the panel`).toBe(RESUME_CARD);
    });
  }
});
