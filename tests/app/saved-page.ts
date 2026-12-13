// A page on Main with a ride saved by SAVE AND LEAVE, played by one device alone: the helper of floor reader
// 7's tests of the Resume panel (tests/app/resume-panel-*.test.ts). No test of its own.
//
// The page is the app's core over a store in memory (tests/app/resume-road.test.ts makes it so) with the
// app's own Focus beside it, told as src/app/game.ts tells it: a picture tells the focus the screen; a key or
// a button is read by the app's readers and taken by `takeIntent`; the store's answer is heard and one step
// of the core follows each press, as a frame of the page follows it. The same page as the one of
// tests/app/abandon-back-returns-to-abandon.test.ts, which keeps its own copy on the head it was handed in on.
//
// Typed here: the Title's road to a ride and the run's own names of the Pause's controls, as
// tests/app/resume-road.test.ts types them; the keyboard's own names of keys (W3C UI Events,
// KeyboardEvent.code). Confirm, Back and the step of the focus on a controller are the buttons the reader
// reads as those, found, not typed.
import { expect } from 'vitest';
import { createCore } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import type { Device } from '../../src/ui/binders/remap_keys';
import { RIDE } from '../../src/ui/binders/title';
import { composed, quietField, SEED, windowOf } from './helpers';
import { CELLS, CONTROLLER, KEYBOARD, PAUSE } from './pause-page';

const ENTER = 'Enter', ESCAPE = 'Escape', DOWN = 'ArrowDown';
const LEAVE = 'run.pause.leave', SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
const [MAIN] = MAIN_SCREENS;

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page over a store in memory, played by one device alone, on Main with a ride saved by SAVE AND LEAVE. */
export async function savedPage(window: string, device: Device, at: string) {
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
